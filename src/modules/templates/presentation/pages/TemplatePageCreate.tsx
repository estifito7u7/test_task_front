import React, { useEffect, useState } from "react";
import { Box, Typography, Fab, Paper, SpeedDial, SpeedDialAction } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import CustomModal from "@/core/ui/components/Modal";
import TemplateForm from "../components/Forms/TemplateForm";
import BoardTemplate from "../components/Boards/BoardTemplate";
import { useNavigate, useParams } from "react-router-dom";
import templatesService from "../../application/services/TemplatesService";
import { TemplateModel } from "../../domain/models/TemplateModel";
import { notify } from "@/core/ui/components/NotifyToast";
import { v4 as uuidv4 } from "uuid";
import * as XLSX from 'xlsx';

interface Column {
  id: string;
  name: string;
}

interface ImportAction {
  icon: React.ReactNode;
  name: string;
  type: 'txt' | 'excel';
}

interface ImportResult {
  columns: Column[];
  totalFound: number;
  imported: number;
  method: string;
  fileName: string;
}

const KANBAN_HEIGHT = "700px";
const STAGING_HEIGHT = "180px";
const MAX_COLUMNS = 9;

const TemplatePageCreate: React.FC = () => {
  // ESTADOS TIPADOS
  const [kanbanColumns, setKanbanColumns] = useState<Column[]>([]);
  const [stagingColumns, setStagingColumns] = useState<Column[]>([]);
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>("");
  const [template, setTemplate] = useState<TemplateModel | undefined>(undefined);
  const [isDraggingItem, setIsDraggingItem] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [modalStates, setModalStates] = useState<{
    modal_create_template: boolean;
  }>({
    modal_create_template: false,
  });

  const navigate = useNavigate();
  const { templateId } = useParams<{ templateId: string }>();
  const isEditing = Boolean(templateId);

  // 🆕 CAMBIO: VERIFICAR SI YA HAY COLUMNAS EN KANBAN
  const hasKanbanColumns = kanbanColumns.length > 0;
  const isSpeedDialDisabled = hasKanbanColumns;

  const actions: ImportAction[] = [
    { icon: <span>📄</span>, name: 'TXT', type: 'txt' },
    { icon: <span>📊</span>, name: 'Excel/ODS', type: 'excel' },
  ];

  // 🆕 FUNCIÓN AUXILIAR: CREAR COLUMNAS TIPADA
  const createColumns = (names: string[], fileName: string): ImportResult => {
    const totalFound = names.length;
    const limitedNames = names.slice(0, MAX_COLUMNS);
    const imported = limitedNames.length;

    const columns: Column[] = limitedNames.map((name, index) => ({
      id: `${Date.now()}-${index}`,
      name: name.trim() || `Columna ${index + 1}`
    }));

    return {
      columns,
      totalFound,
      imported,
      method: `${imported} de ${totalFound}`,
      fileName
    };
  };

  // 🆕 FUNCIÓN AUXILIAR: VALIDAR Y NOTIFICAR
  const handleImportResult = (result: ImportResult, type: 'txt' | 'excel'): void => {
    // 🔥 CAMBIO: VA DIRECTO A KANBAN COLUMNS
    setKanbanColumns(result.columns);

    if (result.totalFound > MAX_COLUMNS) {
      notify.warning(
        `⚠️ Demasiadas columnas! Importamos ${MAX_COLUMNS} que es el máximo permitido`,
        { variant: "warning" }
      );
    } else {
      notify.success(
        `✅ ${result.imported} columnas ${type.toUpperCase()} importadas a KANBAN (${result.method})`,
        { variant: "success" }
      );
    }

    console.log(`📊 Import Result:`, result);
  };

  // 🆕 TXT - VA A KANBAN
  const handleImportTxt = (file: File): void => {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>): void => {
      const content = (e.target?.result as string)?.trim();
      
      if (!content) {
        notify.error("❌ Archivo TXT vacío");
        return;
      }

      const separators: string[] = [
        ',', '.', ';', ':', '|', '\\', '/',
        ' ', '\t', '\n', '\r\n', '\n\r',
        ' | ', ' ; ', ' : ', ', ', '. ',
        '\t,', ',,', ';;'
      ];

      let bestColumns: string[] = [];
      let bestScore = 0;

      separators.forEach((sep: string) => {
        const split: string[] = content
          .split(sep)
          .map((s: string) => s.trim())
          .filter((s: string) => s.length > 0);
        
        const score: number = split.length * (split.every((s: string) => s.length > 1) ? 2 : 1);
        if (score > bestScore && split.length <= 12) {
          bestScore = score;
          bestColumns = split;
        }
      });

      const verticalSplit: string[] = content
        .split('\n')
        .map((line: string) => line.trim())
        .filter((line: string) => line.length > 0);

      if (verticalSplit.length > bestScore && verticalSplit.length <= 12) {
        bestColumns = verticalSplit;
      }

      const cleanNames: string[] = [...new Set(bestColumns)]
        .map((name: string) => 
          name
            .replace(/[^\w\sáéíóúñ]/g, '')
            .trim()
        )
        .filter((name: string) => name.length > 0 && name.length < 50);

      if (cleanNames.length === 0) {
        notify.error("❌ No se encontraron columnas válidas en el TXT");
        return;
      }

      const result = createColumns(cleanNames, file.name);
      handleImportResult(result, 'txt');
    };
    
    reader.readAsText(file, 'utf-8');
  };

  // 🆕 EXCEL - VA A KANBAN
  const handleImportExcel = (file: File): void => {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>): void => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { 
          type: 'array' as const,
          cellDates: true,
          cellNF: false 
        });

        let allColumns: string[] = [];

        workbook.SheetNames.forEach((sheetName: string) => {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData: (string | number | boolean | Date | null)[][] = 
            XLSX.utils.sheet_to_json(worksheet, { 
              header: 1, 
              blankrows: false,
              defval: ''
            }) as any;

          if (jsonData.length === 0) return;

          const firstRow: (string | number | boolean | Date | null)[] = jsonData[0];
          const horizontalCols: string[] = firstRow
            ?.map((cell: any) => String(cell || '').trim())
            .filter((name: string) => name.length > 0)
            ?.slice(0, MAX_COLUMNS) || [];

          const verticalCols: string[] = jsonData
            .map((row: any[]) => String(row[0] || '').trim())
            .filter((name: string) => name.length > 0)
            ?.slice(0, MAX_COLUMNS) || [];

          let bestColsForSheet: string[];
          if (horizontalCols.length > verticalCols.length && 
              horizontalCols.length > 1 &&
              !horizontalCols.every((c: string) => c === '')) {
            bestColsForSheet = horizontalCols;
          } else if (verticalCols.length > 1) {
            bestColsForSheet = verticalCols;
          } else {
            return;
          }

          bestColsForSheet.forEach((col: string) => {
            if (!allColumns.includes(col)) {
              allColumns.push(col);
            }
          });
        });

        const cleanNames: string[] = [...new Set(allColumns)]
          .map((name: string) => 
            name
              .replace(/[^\w\sáéíóúñ]/g, ' ')
              .trim()
          )
          .filter((name: string) => name.length > 0 && name.length < 50);

        if (cleanNames.length === 0) {
          notify.error("❌ No se encontraron columnas válidas en Excel/ODS");
          return;
        }

        const result = createColumns(cleanNames, file.name);
        handleImportResult(result, 'excel');

      } catch (error: any) {
        notify.error(`❌ Error procesando archivo: ${error.message}`);
        console.error('Excel Error:', error);
      }
    };
    
    reader.readAsArrayBuffer(file);
  };

  // 🆕 INPUT FILE - VERIFICA SI ESTÁ DISHABILITADO
  const handleImportFile = (type: 'txt' | 'excel'): void => {
    if (isSpeedDialDisabled) {
      notify.info("ℹ️ SpeedDial deshabilitado - Ya tienes columnas en Kanban");
      return;
    }

    setOpen(false);
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = type === 'txt' 
      ? '.txt,.text,.csv' 
      : '.xlsx,.xls,.ods,.csv';
    input.multiple = false;
    
    input.onchange = (e: Event): void => {
      const target = e.target as HTMLInputElement;
      const file: File | undefined = target.files?.[0];
      
      if (file) {
        notify.info(`📤 Procesando ${file.name}...`);
        if (type === 'txt') {
          handleImportTxt(file);
        } else {
          handleImportExcel(file);
        }
      }
    };
    
    input.click();
  };

  // ... Resto de funciones SIN CAMBIOS ...
  const handleCreateOnHover = (): void => {
    if (!isDraggingItem && stagingColumns.length === 0) {
      const newColumn: Column = { 
        id: `${Date.now()}`, 
        name: "Columna" 
      };
      setStagingColumns([newColumn]);
    }
  };

  const handleModalClose = (): void => {
    setModalStates((prev) => ({ ...prev, modal_create_template: false }));
  };

  const handleDragStart = (): void => {
    setIsDraggingItem(true);
  };

  const handleDragEnd = (result: DropResult): void => {
    setIsDraggingItem(false);
    const { source, destination } = result;
    if (!destination) return;

    if (source.droppableId === "kanban" && destination.droppableId === "staging") {
      notify.error("No se puede mover Kanban a Staging");
      return;
    }

    const getList = (id: string): Column[] => 
      id === "kanban" ? kanbanColumns : stagingColumns;
    
    const setList = (id: string, list: Column[]): void =>
      id === "kanban" ? setKanbanColumns(list) : setStagingColumns(list);

    const sourceList: Column[] = [...getList(source.droppableId)];
    const destinationList: Column[] = [...getList(destination.droppableId)];
    const movedItem: Column = sourceList[source.index];

    if (source.droppableId === destination.droppableId) {
      const newList: Column[] = [
        ...sourceList.slice(0, source.index),
        ...sourceList.slice(source.index + 1),
      ];
      newList.splice(destination.index, 0, movedItem);
      setList(source.droppableId, newList);
      return;
    }

    if (destination.droppableId === "kanban" && destinationList.length >= MAX_COLUMNS) {
      notify.error("No puedes agregar más de 9 columnas");
      return;
    }

    const newSourceList: Column[] = sourceList.filter((_, i) => i !== source.index);
    const newDestinationList: Column[] = [...destinationList];
    newDestinationList.splice(destination.index, 0, movedItem);

    setList(source.droppableId, newSourceList);
    setList(destination.droppableId, newDestinationList);
  };

  const handleDoubleClick = (id: string, name: string): void => {
    setEditingColumnId(id);
    setEditingValue(name);
  };

  const handleChangeName = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setEditingValue(e.target.value);
  };

  const handleBlurOrEnter = (): void => {
    if (editingColumnId) {
      const update = (columns: Column[]): Column[] =>
        columns.map((col: Column) =>
          col.id === editingColumnId
            ? { ...col, name: editingValue.trim() || "Columna" }
            : col
        );
      setKanbanColumns(update(kanbanColumns));
      setStagingColumns(update(stagingColumns));
      setEditingColumnId(null);
    }
  };

  const handleDelete = (id: string): void => {
    setKanbanColumns((prev: Column[]) => prev.filter((col: Column) => col.id !== id));
    setStagingColumns((prev: Column[]) => prev.filter((col: Column) => col.id !== id));
  };

  const handleRefreshData = (): void => {
    setStagingColumns([]);
    setKanbanColumns([]);
    navigate("/templates");
  };

  const handleClickCreateTemplate = (): void => {
    setModalStates((prev) => ({ ...prev, modal_create_template: true }));
  };

  const getTemplate = async (): Promise<void> => {
    try {
      const templateData = await templatesService.getTemplate(templateId!);
      setTemplate(templateData);
    } catch (error: any) {
      console.error("Error", error);
      notify.error(`${error}`);
    }
  };

  useEffect(() => {
    if (template?.columns) {
      const columnsWithId: Column[] = template.columns.map((name: string) => ({
        id: uuidv4(),
        name,
      }));
      setKanbanColumns(columnsWithId);
    }
  }, [template]);

  useEffect(() => {
    if (isEditing) {
      getTemplate();
    }
  }, [isEditing]);

  return (
    <>
      <Typography variant="h5" gutterBottom>
        Kanban interactivo
      </Typography>
      <Paper
        sx={{
          minHeight: "80vh",
          position: "relative",
          p: 2,
          borderRadius: 3,
          boxShadow: "none",
        }}
      >
        {/* 🔥 SPEED DIAL DESHABILITADO CUANDO HAY COLUMNAS */}

        {kanbanColumns.length === 0 &&
         <SpeedDial
          ariaLabel="Import options"
          sx={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            zIndex: 1000,
            // 🆕 ESTILO DESHABILITADO
            opacity: isSpeedDialDisabled ? 0.5 : 1,
            pointerEvents: isSpeedDialDisabled ? 'none' : 'auto'
          }}
          icon={<UploadFileIcon />}
          onClose={() => setOpen(false)}
          onOpen={() => !isSpeedDialDisabled && setOpen(true)}
          open={open && !isSpeedDialDisabled}
          direction="down"
        >
          {actions.map((action: ImportAction) => (
            <SpeedDialAction
              key={action.name}
              icon={action.icon}
              tooltipTitle={
                isSpeedDialDisabled 
                  ? "Deshabilitado - Ya tienes columnas" 
                  : action.name
              }
              onClick={() => handleImportFile(action.type)}
            />
          ))}
        </SpeedDial>
        }
       

      
     

        <Fab
          color="primary"
          aria-label="add"
          onClick={handleClickCreateTemplate}
          sx={{ position: "absolute", top: 0, right: 0, zIndex: 1000 }}
        >
          {isEditing ? <EditIcon /> : <AddIcon />}
        </Fab>

        <DragDropContext
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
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
          />

          <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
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
                  Pasa el cursor aquí para crear una columna
                </Typography>
              }
            />
          </Box>
        </DragDropContext>
      </Paper>

      <CustomModal
        open={modalStates.modal_create_template}
        onClose={handleModalClose}
        widthModal="500px"
      >
        <TemplateForm
          handleCloseModal={handleModalClose}
          kanbanColumns={kanbanColumns}
          template={template!}
          onRefresh={handleRefreshData}
        />
      </CustomModal>
    </>
  );
};

export default TemplatePageCreate;