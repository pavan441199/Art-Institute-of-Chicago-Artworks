import { useCallback, useEffect, useRef, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { OverlayPanel } from 'primereact/overlaypanel';
import { InputNumber } from 'primereact/inputnumber';
import type { DataTableStateEvent } from 'primereact/datatable';
import type { Artwork } from './types/artwork';
import { fetchArtworks } from './api/artworks';
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import './App.css';

const ROWS_PER_PAGE = 10;
const ROWS_PER_PAGE_OPTIONS = [10, 25, 50];

function App() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(ROWS_PER_PAGE);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [customSelectCount, setCustomSelectCount] = useState<number>(1);
  const [loadError, setLoadError] = useState<string | null>(null);
  const overlayRef = useRef<OverlayPanel>(null);

  const loadPage = useCallback(async (pageFirst: number, pageRows: number) => {
    setLoading(true);
    setLoadError(null);
    try {
      const page = Math.floor(pageFirst / pageRows) + 1;
      const res = await fetchArtworks(page, pageRows);
      setArtworks(res.data);
      setTotalRecords(res.pagination.total);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load artworks';
      setLoadError(message);
      setArtworks([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(first, rows);
  }, [first, rows, loadPage]);

  const onPage = (e: DataTableStateEvent) => {
    setFirst(e.first ?? 0);
    setRows(e.rows ?? ROWS_PER_PAGE);
  };

  const currentPageSelection = artworks.filter((a) => selectedIds.has(a.id));

  const onSelectionChange = (e: { value: Artwork[] }): void => {
    const newSelection = e.value ?? [];
    const currentPageIds = new Set(artworks.map((a) => a.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      currentPageIds.forEach((id) => next.delete(id));
      newSelection.forEach((row) => next.add(row.id));
      return next;
    });
  };

  const openCustomSelectOverlay = (e: React.MouseEvent) => {
    overlayRef.current?.toggle(e);
  };

  const applyCustomSelect = () => {
    const n = Math.max(0, Math.min(Number(customSelectCount) || 0, artworks.length));
    const idsToAdd = artworks.slice(0, n).map((a) => a.id);
    setSelectedIds((prev) => new Set([...prev, ...idsToAdd]));
    overlayRef.current?.hide();
  };

  const selectionColumnHeader = (
    <div className="selection-column-header">
      <Button
        icon="pi pi-chevron-down"
        onClick={openCustomSelectOverlay}
        text
        rounded
        className="p-button-icon-only"
        aria-label="Select n rows"
      />
      <OverlayPanel ref={overlayRef}>
        <div className="custom-select-panel">
          <label htmlFor="custom-n">Number of rows to select (from top of current page)</label>
          <InputNumber
            id="custom-n"
            value={customSelectCount}
            onValueChange={(e) => setCustomSelectCount(e.value ?? 1)}
            min={1}
            max={Math.max(1, artworks.length)}
            showButtons
            disabled={artworks.length === 0}
          />
          <Button label="Apply" onClick={applyCustomSelect} disabled={artworks.length === 0} />
        </div>
      </OverlayPanel>
    </div>
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>Art Institute of Chicago – Artworks</h1>
      </header>
      {loadError && (
        <div className="load-error" role="alert">
          {loadError}
        </div>
      )}
      <DataTable
        className="artwork-table"
        value={artworks}
        lazy
        dataKey="id"
        paginator
        first={first}
        rows={rows}
        totalRecords={totalRecords}
        onPage={onPage}
        loading={loading}
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
        selectionMode="checkbox"
        selection={currentPageSelection}
        onSelectionChange={onSelectionChange}
        selectionPageOnly
        metaKeySelection={false}
        tableStyle={{ minWidth: '50rem' }}
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
      >
        <Column
          selectionMode="multiple"
          header={selectionColumnHeader}
          headerStyle={{ width: 'auto', minWidth: '5rem' }}
        />
        <Column field="title" header="Title" sortable={false} />
        <Column field="place_of_origin" header="Place of origin" sortable={false} />
        <Column field="artist_display" header="Artist" sortable={false} />
        <Column field="inscriptions" header="Inscriptions" sortable={false} />
        <Column field="date_start" header="Date start" sortable={false} />
        <Column field="date_end" header="Date end" sortable={false} />
      </DataTable>
      {selectedIds.size > 0 && (
        <p className="selection-summary">{selectedIds.size} row(s) selected across pages</p>
      )}
    </div>
  );
}

export default App;
