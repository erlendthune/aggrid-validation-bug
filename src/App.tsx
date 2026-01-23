import { useCallback, useRef } from 'react';
import {
  ModuleRegistry,
  ClientSideRowModelModule,
  ValidationModule,
  // RowSelectionModule,  // <-- Intentionally NOT imported
} from 'ag-grid-community';
import type { GetRowIdParams, IServerSideDatasource, IServerSideGetRowsParams } from 'ag-grid-community';
import { ServerSideRowModelModule } from 'ag-grid-enterprise';
import { AgGridReact } from 'ag-grid-react';

// BUG: When ServerSideRowModelModule is registered, the validation error
// for missing RowSelectionModule is suppressed - even for grids using clientSide row model.
//
// Expected: ValidationModule should warn about missing RowSelectionModule
// Actual: No warning, getSelectedRows() silently returns []

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ValidationModule,
  ServerSideRowModelModule, // <-- Needed for the server-side grid, but suppresses validation for client-side grid
  // RowSelectionModule,    // <-- Intentionally NOT registered
]);

interface RowData {
  id: number;
  name: string;
  age: number;
}

const clientSideRowData: RowData[] = [
  { id: 1, name: 'Alice', age: 25 },
  { id: 2, name: 'Bob', age: 30 },
  { id: 3, name: 'Charlie', age: 35 },
];

const serverSideRowData: RowData[] = [
  { id: 101, name: 'Server User 1', age: 40 },
  { id: 102, name: 'Server User 2', age: 45 },
  { id: 103, name: 'Server User 3', age: 50 },
];

const columnDefs = [
  { field: 'name' as const },
  { field: 'age' as const },
];

export default function App() {
  const clientGridRef = useRef<AgGridReact<RowData>>(null);
  const serverGridRef = useRef<AgGridReact<RowData>>(null);

  const getRowId = useCallback((params: GetRowIdParams<RowData>) => String(params.data.id), []);

  // Mock server-side datasource
  const serverSideDatasource: IServerSideDatasource = {
    getRows: (params: IServerSideGetRowsParams) => {
      // Simulate server response
      setTimeout(() => {
        params.success({
          rowData: serverSideRowData,
          rowCount: serverSideRowData.length,
        });
      }, 100);
    },
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>AG Grid Validation Bug: ServerSideRowModelModule suppresses RowSelectionModule error</h1>
      
      <div style={{ marginBottom: 20, padding: 10, backgroundColor: '#fff3cd', border: '1px solid #ffc107' }}>
        <strong>Bug Description:</strong>
        <ul>
          <li><code>RowSelectionModule</code> is NOT registered</li>
          <li><code>rowSelection</code> config is used on both grids</li>
          <li><code>ValidationModule</code> is registered</li>
          <li>Both <code>ClientSideRowModelModule</code> and <code>ServerSideRowModelModule</code> are registered (common in real projects)</li>
          <li>Expected: Validation error for missing <code>RowSelectionModule</code></li>
          <li>Actual: No validation error on either grid</li>
        </ul>
      </div>

      <h2>Client-Side Grid (rowModelType=&quot;clientSide&quot;)</h2>
      <p>This grid should show validation error for missing RowSelectionModule, but doesn&apos;t.</p>
      <div style={{ marginBottom: 10, padding: 10, backgroundColor: '#f8d7da', border: '1px solid #f5c6cb' }}>
        <strong>⚠️ Notice:</strong> The checkboxes in front of the rows are missing because <code>RowSelectionModule</code> is not registered. 
        Check the browser console - there is <strong>no error message</strong> warning about this!
      </div>
      <div style={{ height: 200, width: 600, marginBottom: 30 }}>
        <AgGridReact
          ref={clientGridRef}
          rowModelType="clientSide"
          rowData={clientSideRowData}
          columnDefs={columnDefs}
          getRowId={getRowId}
          rowSelection={{
            mode: 'multiRow',
            checkboxes: true,
          }}
        />
      </div>

      <h2>Server-Side Grid (rowModelType=&quot;serverSide&quot;)</h2>
      <p>This grid uses server-side row model and also has row selection enabled.</p>
      <div style={{ height: 200, width: 600 }}>
        <AgGridReact
          ref={serverGridRef}
          rowModelType="serverSide"
          columnDefs={columnDefs}
          getRowId={getRowId}
          serverSideDatasource={serverSideDatasource}
          rowSelection={{
            mode: 'multiRow',
            checkboxes: true,
          }}
        />
      </div>
    </div>
  );
}