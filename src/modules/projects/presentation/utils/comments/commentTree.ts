import { CommentModel } from "@/modules/projects/domain/models/CommentModel";

export interface ReactionChangeData {
  type: "created" | "updated" | "removed";
  reaction: {
    user_id: number;
    comment_id: number;
    type?: "like" | "dislike";
  };
}

export const hydrateCommentThreads = async (
  roots: CommentModel[],
  getReplies: (commentId: number) => Promise<CommentModel[]>,
): Promise<CommentModel[]> => {
  const hydrate = async (comment: CommentModel): Promise<CommentModel> => {
    const embeddedReplies = comment.replies || [];
    const directReplies =
      embeddedReplies.length > 0
        ? embeddedReplies
        : (comment.replies_count || 0) > 0
          ? await getReplies(comment.id)
          : [];

    return {
      ...comment,
      replies: await Promise.all(directReplies.map(hydrate)),
    };
  };

  return Promise.all(roots.map(hydrate));
};

export const countCommentTree = (comments: CommentModel[]): number =>
  comments.reduce(
    (total, comment) => total + 1 + countCommentTree(comment.replies || []),
    0,
  );

const mapCommentTree = (
  tree: CommentModel[],
  matcher: (node: CommentModel) => boolean,
  updater: (node: CommentModel) => CommentModel,
): CommentModel[] =>
  tree.map((node) => {
    const replies = node.replies
      ? mapCommentTree(node.replies, matcher, updater)
      : [];
    const current = replies !== node.replies ? { ...node, replies } : node;
    return matcher(current) ? updater(current) : current;
  });

const commentExists = (tree: CommentModel[], id?: number): boolean => {
  if (!id) return false;
  return tree.some((node) => {
    if (node.id === id) return true;
    return commentExists(node.replies || [], id);
  });
};

export const insertCommentInTree = (
  tree: CommentModel[],
  newComment: CommentModel,
): CommentModel[] => {
  if (commentExists(tree, newComment.id)) return tree;

  if (newComment.parent_id) {
    return mapCommentTree(
      tree,
      (node) => node.id === newComment.parent_id,
      (node) => ({
        ...node,
        replies_count: (node.replies_count || 0) + 1,
        replies: [...(node.replies || []), { ...newComment, replies: [] }],
      }),
    );
  }

  return [
    {
      ...newComment,
      replies: [],
      replies_count: newComment.replies_count || 0,
    },
    ...tree,
  ];
};

export const updateCommentInTree = (
  tree: CommentModel[],
  updatedComment: CommentModel,
): CommentModel[] =>
  mapCommentTree(
    tree,
    (node) => node.id === updatedComment.id,
    (node) => ({ ...node, ...updatedComment, replies: node.replies || [] }),
  );

export const deleteCommentFromTree = (
  tree: CommentModel[],
  commentId: number,
): CommentModel[] => {
  const deleteTree = (nodes: CommentModel[]): CommentModel[] =>
    nodes
      .filter((node) => node.id !== commentId)
      .map((node) => {
        const replies = deleteTree(node.replies || []);
        return {
          ...node,
          replies,
          replies_count: replies.length,
        };
      });

  return deleteTree(tree);
};

export const applyReactionToCommentTree = (
  tree: CommentModel[],
  data: ReactionChangeData,
): CommentModel[] =>
  mapCommentTree(
    tree,
    (node) => node.id === data.reaction.comment_id,
    (node) => {
      let newLikes = node.likes_count || 0;
      let newDislikes = node.dislikes_count || 0;
      const currentReaction = node.user_reaction?.type;
      const incomingReaction = data.reaction.type;

      if (data.type === "removed") {
        if (currentReaction === "like") newLikes = Math.max(newLikes - 1, 0);
        if (currentReaction === "dislike")
          newDislikes = Math.max(newDislikes - 1, 0);
      } else if (incomingReaction) {
        if (currentReaction && currentReaction !== incomingReaction) {
          if (currentReaction === "like") newLikes = Math.max(newLikes - 1, 0);
          if (currentReaction === "dislike")
            newDislikes = Math.max(newDislikes - 1, 0);
        }
        if (!currentReaction || currentReaction !== incomingReaction) {
          if (incomingReaction === "like") newLikes += 1;
          if (incomingReaction === "dislike") newDislikes += 1;
        }
      }

      const nextUserReaction =
        data.type === "removed"
          ? undefined
          : incomingReaction
            ? { type: incomingReaction }
            : node.user_reaction;

      return {
        ...node,
        likes_count: newLikes,
        dislikes_count: newDislikes,
        user_reaction: nextUserReaction,
      };
    },
  );
