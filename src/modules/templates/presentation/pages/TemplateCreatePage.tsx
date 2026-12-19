import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ChangeEvent, FC, ReactNode } from "react";
import {
  Box,
  Button,
  Chip,
  GlobalStyles,
  Menu,
  MenuItem,
  Paper,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import EditIcon from "@mui/icons-material/Edit";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import { DragDropContext } from "@hello-pangea/dnd";
import type { DropResult } from "@hello-pangea/dnd";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from "uuid";
import CustomModal from "../../../../core/ui/components/Modal";
import PageIntro from "../../../../core/ui/components/PageIntro";
import { notify } from "../../../../core/ui/components/NotifyToast";
import { routes } from "../../../../main/router/constants/routes";
import templatesService from "../../composition/templatesService";
import type {
  TemplateColumn,
  TemplateModel,
} from "../../domain/models/TemplateModel";
import BoardTemplate from "../components/boards/BoardTemplate";
import TemplateForm from "../components/forms/TemplateForm";

import {
  parseSpreadsheetColumns,
  parseTextColumns,
} from "../utils/importTemplateColumns";

interface ImportAction {
  icon: ReactNode;
  name: string;
  type: "txt" | "excel";
}

interface ImportResult {
  columns: TemplateColumn[];
  imported: number;
  method: string;
}

const KANBAN_HEIGHT = "100%";
const STAGING_HEIGHT = "100%";
const IMPORT_ACTIONS: ImportAction[] = [
  {
    icon: <DescriptionOutlinedIcon fontSize="small" />,
    name: "TXT",
    type: "txt",
  },
  {
    icon: <TableChartOutlinedIcon fontSize="small" />,
    name: "Excel/ODS",
    type: "excel",
  },
];

const TemplateCreatePage: FC = () => {
  const { t } = useTranslation();
  const editorRef = useRef<HTMLDivElement>(null);
  const [editorHeight, setEditorHeight] = useState<number | null>(null);
  const [kanbanColumns, setKanbanColumns] = useState<TemplateColumn[]>([]);
  const [stagingColumns, setStagingColumns] = useState<TemplateColumn[]>([]);
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>("");
  const [template, setTemplate] = useState<TemplateModel | undefined>(
    undefined,
  );
  const [importAnchor, setImportAnchor] = useState<HTMLElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const [modalStates, setModalStates] = useState<{
    modal_create_template: boolean;
  }>({
    modal_create_template: false,
  });

  const navigate = useNavigate();
  const { templateId } = useParams<{ templateId: string }>();
  const isEditing = Boolean(templateId);

  const hasKanbanColumns = kanbanColumns.length > 0;
  const isSpeedDialDisabled = hasKanbanColumns;

  const createColumns = (names: string[]): ImportResult => {
    const totalFound = names.length;
    const imported = totalFound;

    const columns: TemplateColumn[] = names.map((name, index) => ({
      id: `${Date.now()}-${index}`,
      name:
        name.trim() ||
        t("templates.editor.numberedColumn", { number: index + 1 }),
    }));

    return {
      columns,
      imported,
      method: t("templates.editor.import.method", {
        imported,
        total: totalFound,
      }),
    };
  };

  const handleImportResult = (
    result: ImportResult,
    type: "txt" | "excel",
  ): void => {
    setKanbanColumns(result.columns);

    notify.success(
      t("templates.editor.import.success", {
        count: result.imported,
        type: type.toUpperCase(),
        method: result.method,
      }),
    );
  };

  const handleImportTxt = (file: File): void => {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>): void => {
      const content = (e.target?.result as string)?.trim();

      if (!content) {
        notify.error(t("templates.editor.import.emptyText"));
        return;
      }

      const cleanNames = parseTextColumns(content);

      if (cleanNames.length === 0) {
        notify.error(t("templates.editor.import.invalidText"));
        return;
      }

      const result = createColumns(cleanNames);
      handleImportResult(result, "txt");
    };

    reader.readAsText(file, "utf-8");
  };

  const handleImportExcel = (file: File): void => {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>): void => {
      try {
        const cleanNames = parseSpreadsheetColumns(
          e.target?.result as ArrayBuffer,
        );

        if (cleanNames.length === 0) {
          notify.error(t("templates.editor.import.invalidSpreadsheet"));
          return;
        }

        const result = createColumns(cleanNames);
        handleImportResult(result, "excel");
      } catch (error: unknown) {
        notify.error(
          t("templates.editor.import.processingError", {
            message: error instanceof Error ? error.message : String(error),
          }),
        );
        console.error("Excel Error:", error);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleImportFile = (type: "txt" | "excel"): void => {
    if (isSpeedDialDisabled) {
      notify.info(t("templates.editor.import.disabled"));
      return;
    }

    setImportAnchor(null);
    const input = document.createElement("input");
    input.type = "file";
    input.accept = type === "txt" ? ".txt,.text,.csv" : ".xlsx,.xls,.ods,.csv";
    input.multiple = false;

    input.onchange = (e: Event): void => {
      const target = e.target as HTMLInputElement;
      const file: File | undefined = target.files?.[0];

      if (file) {
        notify.info(
          t("templates.editor.import.processing", { name: file.name }),
        );
        if (type === "txt") {
          handleImportTxt(file);
        } else {
          handleImportExcel(file);
        }
      }
    };

    input.click();
  };

  const handleCreateOnHover = useCallback((): void => {
    if (!isDraggingRef.current && stagingColumns.length === 0) {
      const newColumn: TemplateColumn = {
        id: `${Date.now()}`,
        name: t("templates.editor.defaultColumn"),
      };
      setStagingColumns([newColumn]);
    }
  }, [stagingColumns.length, t]);

  const handleModalClose = (): void => {
    setModalStates((prev) => ({ ...prev, modal_create_template: false }));
  };

  const handleDragStart = useCallback((): void => {
    isDraggingRef.current = true;
  }, []);

  const handleDragEnd = useCallback(
    (result: DropResult): void => {
      isDraggingRef.current = false;
      const { source, destination } = result;
      if (!destination) return;

      if (
        source.droppableId === "kanban" &&
        destination.droppableId === "staging"
      ) {
        notify.error(t("templates.editor.moveToStagingError"));
        return;
      }

      const getList = (id: string): TemplateColumn[] =>
        id === "kanban" ? kanbanColumns : stagingColumns;

      const setList = (id: string, list: TemplateColumn[]): void =>
        id === "kanban" ? setKanbanColumns(list) : setStagingColumns(list);

      const sourceList: TemplateColumn[] = [...getList(source.droppableId)];
      const destinationList: TemplateColumn[] = [
        ...getList(destination.droppableId),
      ];
      const movedItem: TemplateColumn = sourceList[source.index];

      if (source.droppableId === destination.droppableId) {
        const newList: TemplateColumn[] = [
          ...sourceList.slice(0, source.index),
          ...sourceList.slice(source.index + 1),
        ];
        newList.splice(destination.index, 0, movedItem);
        setList(source.droppableId, newList);
        return;
      }

      const newSourceList: TemplateColumn[] = sourceList.filter(
        (_, i) => i !== source.index,
      );
      const newDestinationList: TemplateColumn[] = [...destinationList];
      newDestinationList.splice(destination.index, 0, movedItem);

      setList(source.droppableId, newSourceList);
      setList(destination.droppableId, newDestinationList);
    },
    [kanbanColumns, stagingColumns, t],
  );

  const handleDoubleClick = useCallback(
    (id: string | null, name: string): void => {
      setEditingColumnId(id);
      setEditingValue(name);
    },
    [],
  );

  const handleChangeName = useCallback(
    (e: ChangeEvent<HTMLInputElement>): void => {
      setEditingValue(e.target.value);
    },
    [],
  );

  const handleBlurOrEnter = useCallback((): void => {
    if (editingColumnId) {
      const update = (columns: TemplateColumn[]): TemplateColumn[] =>
        columns.map((col: TemplateColumn) =>
          col.id === editingColumnId
            ? {
                ...col,
                name:
                  editingValue.trim() || t("templates.editor.defaultColumn"),
              }
            : col,
        );
      setKanbanColumns((prev) => update(prev));
      setStagingColumns((prev) => update(prev));
      setEditingColumnId(null);
    }
  }, [editingColumnId, editingValue, t]);

  const handleDelete = useCallback((id: string): void => {
    setKanbanColumns((prev: TemplateColumn[]) =>
      prev.filter((col: TemplateColumn) => col.id !== id),
    );
    setStagingColumns((prev: TemplateColumn[]) =>
      prev.filter((col: TemplateColumn) => col.id !== id),
    );
  }, []);

  const handleRefreshData = (): void => {
    setStagingColumns([]);
    setKanbanColumns([]);
    navigate("/templates");
  };

  const handleClickCreateTemplate = (): void => {
    setModalStates((prev) => ({ ...prev, modal_create_template: true }));
  };

  const getTemplate = useCallback(async (): Promise<void> => {
    try {
      const templateData = await templatesService.getTemplate(templateId!);
      setTemplate(templateData);
    } catch (error: unknown) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
  }, [templateId]);

  useLayoutEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const updateHeight = () => {
      const viewportBottom =
        window.visualViewport?.height ?? window.innerHeight;
      const mainBottom =
        editor.closest("main")?.getBoundingClientRect().bottom ??
        viewportBottom;
      setEditorHeight(
        Math.max(
          1,
          Math.floor(
            Math.min(viewportBottom, mainBottom) -
              editor.getBoundingClientRect().top -
              20,
          ),
        ),
      );
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    if (editor.parentElement) observer.observe(editor.parentElement);
    window.addEventListener("resize", updateHeight);
    window.visualViewport?.addEventListener("resize", updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
      window.visualViewport?.removeEventListener("resize", updateHeight);
    };
  }, []);

  useEffect(() => {
    if (template?.columns) {
      const columnsWithId: TemplateColumn[] = template.columns.map(
        (name: string) => ({
          id: uuidv4(),
          name,
        }),
      );
      setKanbanColumns(columnsWithId);
    }
  }, [template]);

  useEffect(() => {
    if (isEditing) {
      getTemplate();
    }
  }, [isEditing, getTemplate]);

  return (
    <Box
      ref={editorRef}
      className="template-editor"
      sx={{
        height: editorHeight ?? "calc(100dvh - 200px)",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        minHeight: 0,
        overflow: "hidden",
        containerType: "size",
        containerName: "template-editor",
        "& *": { boxSizing: "border-box" },
      }}
    >
      <GlobalStyles
        styles={{
          "html:has(.template-editor), body:has(.template-editor)": {
            overflow: "hidden",
            overscrollBehavior: "none",
          },
          "main:has(.template-editor)": {
            overflow: "hidden !important",
            minHeight: 0,
            scrollbarWidth: "none",
          },
          "main:has(.template-editor)::-webkit-scrollbar": { display: "none" },
        }}
      />
      <Box sx={{ flexShrink: 0, mb: 2 }}>
        <PageIntro
          eyebrow={t("templates.editor.eyebrow")}
          title={t(
            isEditing
              ? "templates.editor.editTitle"
              : "templates.editor.createTitle",
          )}
          description={t("templates.editor.description")}
          action={
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate(routes.TEMPLATES.path)}
                sx={{
                  color: "text.secondary",
                  "@container template-editor (max-width: 550px)": {
                    p: "5px 10px",
                    fontSize: 11,
                  },
                }}
              >
                {t("templates.editor.back")}
              </Button>
              <Button
                variant="outlined"
                startIcon={<UploadFileIcon />}
                disabled={isSpeedDialDisabled}
                aria-haspopup="menu"
                aria-expanded={Boolean(importAnchor)}
                onClick={(event) => setImportAnchor(event.currentTarget)}
                sx={{
                  borderRadius: 2,
                  boxShadow: "none",
                  "@container template-editor (max-width: 550px)": {
                    p: "5px 10px",
                    fontSize: 11,
                  },
                }}
              >
                {t("templates.editor.importFiles")}
              </Button>
              <Menu
                anchorEl={importAnchor}
                open={Boolean(importAnchor)}
                onClose={() => setImportAnchor(null)}
              >
                {IMPORT_ACTIONS.map((action) => (
                  <MenuItem
                    key={action.type}
                    onClick={() => handleImportFile(action.type)}
                    sx={{ gap: 1.5, fontSize: 13 }}
                  >
                    {action.icon}
                    {action.name}
                  </MenuItem>
                ))}
              </Menu>
              <Button
                variant="contained"
                startIcon={isEditing ? <EditIcon /> : <AddIcon />}
                onClick={handleClickCreateTemplate}
                sx={{
                  borderRadius: 2,
                  px: 2.5,
                  boxShadow: "none",
                  "@container template-editor (max-width: 550px)": {
                    p: "5px 10px",
                    fontSize: 11,
                  },
                }}
              >
                {t(
                  isEditing
                    ? "templates.editor.saveChanges"
                    : "templates.editor.save",
                )}
              </Button>
            </Box>
          }
        />
      </Box>
      <Paper
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          position: "relative",
          p: 0,
          borderRadius: 3,
          boxShadow: "none",
          border: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            p: { xs: 2, md: 2.5 },
            display: "flex",
            gap: 1.5,
            alignItems: "center",
            borderBottom: "1px solid",
            borderColor: "divider",
            flexShrink: 0,
            minHeight: 64,
            py: "10px",
            "@container template-editor (max-height: 520px)": {
              minHeight: 52,
              py: "6px",
            },
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: "grid",
              placeItems: "center",
              color: "primary.main",
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
            }}
          >
            <ViewKanbanOutlinedIcon />
          </Box>
          <Box>
            <Typography fontWeight={700}>
              {t("templates.editor.boardTitle")}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("templates.editor.boardHint")}
            </Typography>
          </Box>
          <Chip
            size="small"
            label={t("templates.editor.columnCount", {
              count: kanbanColumns.length,
            })}
            sx={{
              ml: "auto",
              bgcolor: "background.default",
              fontSize: 11,
              "@container template-editor (max-width: 550px)": {
                display: "none",
              },
            }}
          />
        </Box>

        <DragDropContext
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              p: "12px",
              "@container template-editor (max-height: 520px)": { p: "8px" },
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.025),
            }}
          >
            <BoardTemplate
              droppableId="kanban"
              columns={kanbanColumns}
              height={KANBAN_HEIGHT}
              editingId={editingColumnId}
              editingValue={editingValue}
              onDoubleClick={handleDoubleClick}
              onChange={handleChangeName}
              onBlurOrEnter={handleBlurOrEnter}
              onDelete={handleDelete}
              placeholderText={
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <ViewKanbanOutlinedIcon
                    sx={{
                      fontSize: 38,
                      color: "primary.main",
                      mb: 1,
                      opacity: 0.6,
                    }}
                  />
                  <Typography fontWeight={650}>
                    {t("templates.editor.emptyTitle")}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t("templates.editor.emptyDescription")}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t("templates.editor.emptyImportHint")}
                  </Typography>
                </Box>
              }
            />
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flexShrink: 0,
              gap: "4px",
              p: "8px 12px 12px",
              mt: 0,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                maxWidth: 500,
                gap: 1,
              }}
            >
              <Typography
                variant="overline"
                sx={{
                  fontSize: 10,
                  letterSpacing: ".12em",
                  color: "primary.main",
                  fontWeight: 700,
                }}
              >
                {t("templates.editor.newColumn")}
              </Typography>
              <Button
                size="small"
                startIcon={<AddIcon />}
                onClick={handleCreateOnHover}
              >
                {t("templates.editor.prepareColumn")}
              </Button>
            </Box>
            <Box
              sx={{
                width: "100%",
                maxWidth: 500,
                height: "clamp(96px, 20cqh, 180px)",
                minHeight: 0,
                "@container template-editor (max-height: 520px)": {
                  height: 90,
                },
              }}
            >
              <BoardTemplate
                droppableId="staging"
                columns={stagingColumns}
                height={STAGING_HEIGHT}
                editingId={editingColumnId}
                editingValue={editingValue}
                onDoubleClick={handleDoubleClick}
                onChange={handleChangeName}
                onBlurOrEnter={handleBlurOrEnter}
                onDelete={handleDelete}
                onMouseEnter={handleCreateOnHover}
                placeholderText={
                  <Typography
                    variant="body2"
                    color="textSecondary"
                    textAlign="center"
                    width="100%"
                    display="block"
                  >
                    {t("templates.editor.hoverHint")}
                  </Typography>
                }
              />
            </Box>
          </Box>
        </DragDropContext>
      </Paper>

      <CustomModal
        open={modalStates.modal_create_template}
        onClose={handleModalClose}
        widthModal="560px"
      >
        <TemplateForm
          handleCloseModal={handleModalClose}
          kanbanColumns={kanbanColumns}
          template={template!}
          onRefresh={handleRefreshData}
        />
      </CustomModal>
    </Box>
  );
};

export default TemplateCreatePage;
