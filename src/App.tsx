import { useRef } from 'react';
import {
  ModuleRegistry,
  ClientSideRowModelModule,
  ValidationModule,
  // RowSelectionModule,  // <-- Intentionally NOT imported
} from 'ag-grid-community';
import { ServerSideRowModelModule } from 'ag-grid-enterprise';
import { AgGridReact } from 'ag-grid-react';

// BUG: When ServerSideRowModelModule is registered, the validation error
// for missing RowSelectionModule is suppressed.
//
// Expected: ValidationModule should warn about missing RowSelectionModule
// Actual: No warning, getSelectedRows() silently returns []

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  ValidationModule,
  //ServerSideRowModelModule, // <-- Comment this out to see the validation error
  // RowSelectionModule,    // <-- Intentionally NOT registered
]);

const rowData = [
  { name: 'Alice', age: 25 },
  { name: 'Bob', age: 30 },
  { name: 'Charlie', age: 35 },
];

const columnDefs = [
  { field: 'name' },
  { field: 'age' },
];

export default function App() {
  const gridRef = useRef<AgGridReact>(null);

  const handleGetSelected = () => {
    const selected = gridRef.current?.api.getSelectedRows();
    console.log('getSelectedRows() returned:', selected);
    // BUG: Returns [] silently when ServerSideRowModelModule is registered
    // Expected: Should show validation error #200
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>AG Grid Validation Bug: ServerSideRowModelModule suppresses RowSelectionModule error</h1>
      
      <div style={{ marginBottom: 20, padding: 10, backgroundColor: '#fff3cd', border: '1px solid #ffc107' }}>
        <strong>Bug Description:</strong>
        <ul>
          <li><code>RowSelectionModule</code> is NOT registered</li>
          <li><code>rowSelection</code> config is used</li>
          <li><code>ValidationModule</code> is registered</li>
          <li>When <code>ServerSideRowModelModule</code> is registered → No validation error</li>
          <li>When <code>ServerSideRowModelModule</code> is NOT registered → Error #200 appears correctly</li>
        </ul>
      </div>

      <button onClick={handleGetSelected} style={{ marginBottom: 10, padding: '8px 16px' }}>
        Call getSelectedRows()
      </button>

      <div style={{ height: 400, width: 600 }}>
        <AgGridReact
          ref={gridRef}
          rowData={rowData}
          columnDefs={columnDefs}
          rowSelection={{
            mode: 'multiRow',
            checkboxes: true,
          }}
        />
      </div>
    </div>
  );
}