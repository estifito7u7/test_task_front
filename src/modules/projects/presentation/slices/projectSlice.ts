import { createSlice } from "@reduxjs/toolkit";
import { ProjectModel } from "../../domain/models/ProjectModel";
import {
  persistLocalStorage,
  clearLocalStorage,
} from "@/core/utils/localStorage";

export const EmptyState: ProjectModel = {};

export const sliceKey = "PROJECT";

export const ProjectSlice = createSlice({
  name: sliceKey,
  initialState: localStorage.getItem(sliceKey)
    ? JSON.parse(localStorage.getItem(sliceKey) as string)
    : EmptyState,
  reducers: {
    createProject: (_state, action) => {
      persistLocalStorage<ProjectModel>(sliceKey, action.payload);
      return action.payload;
    },
    updateProject: (state, action) => {
      const updatedProject = { ...state, ...action.payload };
      persistLocalStorage<ProjectModel>(sliceKey, updatedProject);
      return updatedProject;
    },
    updateColumns: (state, action) => {
      // Aquí actualizamos solo las columnas del proyecto
      const updatedProject = {
        ...state,
        columns: action.payload,
      };
      persistLocalStorage<ProjectModel>(sliceKey, updatedProject);
      return updatedProject;
    },
    resetProject: () => {
      clearLocalStorage(sliceKey);
      return EmptyState;
    },
  },
  extraReducers: (builder) => {
    const clearProject = () => {
      clearLocalStorage(sliceKey);
      return EmptyState;
    };
    builder.addCase("auth/logOut", clearProject);
    builder.addCase("auth/setCredentials", clearProject);
  },
});

export const { createProject, updateProject, updateColumns, resetProject } =
  ProjectSlice.actions;

export default ProjectSlice.reducer;
