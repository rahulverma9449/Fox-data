import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  useLayoutEffect,
} from "react";

import "../errors/viewerrors.css";
import { ChevronUp, ChevronDown, ChevronsUpDown, Filter } from "lucide-react";

import ColumnFilterPopup from "../../components/common/ColumnFilterPopup";
import SyncedXScrollbar from "../../components/common/SyncedXScrollbar";
import BottomPager from "../errors/BottomPager.jsx";
import HeaderSizeControls from "../errors/HeaderSizeControls.jsx";

import { fetchErrors, bulkUpdateErrors, patchErrorRow } from "../../api/errors";
import { toast } from "react-toastify";
import useDatasetConfig from "../../hooks/useDatasetConfig";

const MIN_W = 80;
const MAX_W = 560;

// --------------------------
// INCORRECT VALUE RULES
// --------------------------
const incorrect = {
  countryCode: ["+2", "+3", "+6"],
  countryName: ["XYZ", "NLL"],
  state: ["UNK", "NLL"],
};

// --------------------------
// COMPONENT START
// --------------------------
export default function ViewError({ selectedDataset }) {
  const datasetId =
    typeof selectedDataset === "object"
      ? selectedDataset.id
      : selectedDataset || null;

  const { config } = useDatasetConfig(datasetId);

  // --------------------------
  // COLUMN CONFIG (from backend or default)
  // --------------------------
  const DEFAULT_COLUMNS = [
    { key: "errorMessage", label: "Error Message", width: 260 },
    { key: "firstName", label: "First Name", width: 130 },
    { key: "lastName", label: "Last Name", width: 140 },
    { key: "countryCode", label: "Country Code", width: 120 },
    { key: "countryName", label: "Country Name", width: 140 },
    { key: "phone", label: "Phone", width: 140 },
    { key: "state", label: "State", width: 100 },
    { key: "errorObserved", label: "Error Observed", width: 120 },
    { key: "errorAge", label: "Error Age (Days)", width: 120 },
    { key: "updatedAt", label: "Updated Date/Time", width: 160 },
  ];

  const DEFAULT_FIND_REPLACE_FIELDS = [
    { label: "Country Code", field: "countryCode" },
    { label: "Country Name", field: "countryName" },
    { label: "State", field: "state" },
  ];

  const allColumns = config?.viewErrors?.columns || DEFAULT_COLUMNS;
  const findReplaceFields =
    config?.viewErrors?.findReplaceFields || DEFAULT_FIND_REPLACE_FIELDS;

  const labelToField = useMemo(
    () => Object.fromEntries(findReplaceFields.map((f) => [f.label, f.field])),
    [findReplaceFields]
  );

  // --------------------------
  // STATE
  // --------------------------
  const [tableData, setTableData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  const [selectedField, setSelectedField] = useState("");
  const [findValue, setFindValue] = useState("");
  const [replaceValue, setReplaceValue] = useState("");

  const [loading, setLoading] = useState(false);

  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [filters, setFilters] = useState({});
  const [filterDropdown, setFilterDropdown] = useState(null);

  const [columnPopup, setColumnPopup] = useState(false);
  const [columnSelection, setColumnSelection] = useState({});

  const [visibleColumns, setVisibleColumns] = useState({});
  const [columnWidths, setColumnWidths] = useState({});

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [showModal, setShowModal] = useState(false);
 
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRowId, setEditRowId] = useState(null);
  const [editCountryCode, setEditCountryCode] = useState("");
  const [editCountryName, setEditCountryName] = useState("");
  const [editState, setEditState] = useState("");

  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const toolbarRef = useRef(null);
  const theadRef = useRef(null);
  const viewportRef = useRef(null);

  const [rowHeight, setRowHeight] = useState(28);
  useEffect(() => {
    document.documentElement.style.setProperty("--row-h", `${rowHeight}px`);
  }, [rowHeight]);

  const resizingRef = useRef(null);

  // --------------------------
  // INITIAL COLUMN SETUP
  // --------------------------
  useEffect(() => {
    if (!Object.keys(visibleColumns).length) {
      const initVisibility = {};
      allColumns.forEach((c) => (initVisibility[c.key] = c.visible !== false));
      setVisibleColumns(initVisibility);
    }

    if (!Object.keys(columnWidths).length) {
      const initWidths = {};
      allColumns.forEach((c) => (initWidths[c.key] = c.width || 140));
      setColumnWidths(initWidths);
    }
  }, [allColumns]);

  // --------------------------
  // BACKEND DATA LOADING
  // --------------------------
  const loadErrors = useCallback(async () => {
    if (!datasetId) return;

    try {
      setLoading(true);

      const backendSortKey = sortConfig.key
        ? sortConfig.key
        : null;

      const params = {
        page: currentPage,
        page_size: rowsPerPage,
        sort_key: backendSortKey,
        sort_dir: sortConfig.direction,
        filters: filters || null,
      };

      const { rows, total } = await fetchErrors(datasetId, params);

      const normalized = (rows || []).map((r) => {
        const mapped = {
          id: r.id,
          errorMessage: r.errorMessage,
          firstName: r.firstName,
          lastName: r.lastName,
          countryCode: r.countryCode,
          countryName: r.countryName,
          phone: r.phone,
          state: r.state,
          errorObserved: r.errorObserved,
          errorAge: r.errorAge,
          updatedAt: r.updatedAt,
          prevCountryCode: r.prevCountryCode,
          prevCountryName: r.prevCountryName,
          prevState: r.prevState,
          fullyFixed: r.fullyFixed || false,
        };

        const finalErrorAge =
          mapped.errorAge ??
          (mapped.errorObserved
            ? calculateErrorAge(mapped.errorObserved)
            : 0);

        const finalErrorMessage =
          mapped.errorMessage ??
          buildErrorMessage(
            mapped.countryCode,
            mapped.countryName,
            mapped.state
          );

        return {
          ...mapped,
          errorAge: finalErrorAge,
          errorMessage: finalErrorMessage,
          highlight: false,
          cellHighlightKey: null,
        };
      });

      setTableData(normalized);
      setTotalCount(Number.isFinite(total) ? total : normalized.length);
      setSelectedRowIds([]);

      setTimeout(() => autoFit25Rows(), 50);
    } catch (err) {
      toast.error(err.message || "Failed to load errors");
    } finally {
      setLoading(false);
    }
  }, [
    datasetId,
    currentPage,
    rowsPerPage,
    sortConfig.key,
    sortConfig.direction,
    filters,
  ]);

  useEffect(() => {
    loadErrors();
  }, [loadErrors]);

  // --------------------------
  // CALCULATE ERROR AGE
  // --------------------------
  const calculateErrorAge = (observedDate) => {
    if (!observedDate) return 0;
    const today = new Date();
    const observed = new Date(observedDate);
    return Math.floor((today - observed) / (1000 * 60 * 60 * 24));
  };

  // --------------------------
  // BUILD ERROR MESSAGE
  // --------------------------
  const buildErrorMessage = (cc, cn, st) => {
    const msgs = [];
    if (incorrect.countryCode.includes(cc)) msgs.push("Incorrect Country Code");
    if (incorrect.countryName.includes(cn)) msgs.push("Incorrect Country Name");
    if (incorrect.state.includes(st)) msgs.push("Incorrect State");
    return msgs.length ? msgs.join(", ") : "—";
  };

  // --------------------------
  // RENDER CURRENT (PREVIOUS)
  // --------------------------
  const valueIsBad = (key, v) => {
    if (key === "countryCode") return incorrect.countryCode.includes(v);
    if (key === "countryName") return incorrect.countryName.includes(v);
    if (key === "state") return incorrect.state.includes(v);
    return false;
  };

  const renderCurrentWithPrev = (key, current, prev) => {
    const currBad = valueIsBad(key, current);
    const prevExists = prev !== null && prev !== undefined && prev !== "";

    if (!prevExists) {
      return currBad ? (
        <span className="old-value-red">{current}</span>
      ) : (
        <span className="new-value-green">{current}</span>
      );
    }

    const prevBad = valueIsBad(key, prev);

    return (
      <>
        <span className={currBad ? "old-value-red" : "new-value-green"}>
          {current}
        </span>
        <span className="arrow-sep"> (</span>
        <span className={prevBad ? "old-value-red" : "new-value-green"}>
          {prev}
        </span>
        )
      </>
    );
  };

  
  const autoFit25Rows = useCallback(() => {
    if (rowsPerPage !== 25) return;
    const winH =
      window.innerHeight || document.documentElement.clientHeight || 0;
    const containerTop = containerRef.current
      ? containerRef.current.getBoundingClientRect().top
      : 0;

    const headerH = headerRef.current?.offsetHeight || 0;
    const toolbarH = toolbarRef.current?.offsetHeight || 0;
    const theadH = theadRef.current?.offsetHeight || 0;

    const SAFETY = 16;
    const available =
      winH - containerTop - headerH - toolbarH - theadH - SAFETY;

    const next = Math.max(24, Math.floor(available / 25));
    if (Number.isFinite(next)) setRowHeight(next);
  }, [rowsPerPage]);

  useLayoutEffect(() => {
    autoFit25Rows();
    window.addEventListener("resize", autoFit25Rows);
    return () => window.removeEventListener("resize", autoFit25Rows);
  }, [autoFit25Rows, tableData.length]);

  // --------------------------
  // ROW SELECTION
  // --------------------------
  const toggleRow = (id) => {
    setSelectedRowIds((prev) =>
      prev.length === 1 && prev[0] === id ? [] : [id]
    );

    const row = tableData.find((r) => r.id === id);
    if (row && selectedField) {
      const key = labelToField[selectedField];
      if (key) setFindValue(row[key]);
    }
  };

  
  const handleBulkUpdate = () => {
    if (!selectedField || !replaceValue) {
      toast.warning("Select field and 'Replace with' value.");
      return;
    }
    if (!selectedRowIds.length && !findValue) {
      toast.warning("Select row or enter 'Value to Replace'.");
      return;
    }
    setShowModal(true);
  };

  const confirmBulkUpdate = async () => {
    setShowModal(false);
    const field = labelToField[selectedField];

    const payload = {
      field,
      replaceValue,
      findValue: selectedRowIds.length ? null : findValue,
      selectedIds: selectedRowIds.length ? selectedRowIds : null,
    };

    try {
      const resp = await bulkUpdateErrors(datasetId, payload);
      toast.success(`Updated ${resp.updatedCount} record(s).`);
      setFindValue("");
      setSelectedRowIds([]);
      loadErrors();
    } catch (err) {
      toast.error(err.message || "Bulk update failed.");
    }
  };

  // --------------------------
  // SINGLE ROW EDIT
  // --------------------------
  const openEditModal = () => {
    if (selectedRowIds.length !== 1) return;
    const row = tableData.find((r) => r.id === selectedRowIds[0]);
    if (!row) return;

    setEditRowId(row.id);
    setEditCountryCode(row.countryCode);
    setEditCountryName(row.countryName);
    setEditState(row.state);
    setShowEditModal(true);
  };

  const saveEditRow = async () => {
    try {
      await patchErrorRow(editRowId, {
        countryCode: editCountryCode,
        countryName: editCountryName,
        state: editState,
      });

      toast.success("Row updated.");
      setShowEditModal(false);
      setEditRowId(null);

      loadErrors();
      setSelectedRowIds([editRowId]);
    } catch (err) {
      toast.error(err.message || "Update failed.");
    }
  };

  // --------------------------
  // SORTING
  // --------------------------
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc")
      direction = "desc";

    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  // --------------------------
  // FILTERS
  // --------------------------
  const handleFilterOk = (key, values) => {
    setFilters((prev) => ({ ...prev, [key]: values }));
    setCurrentPage(1);
    setFilterDropdown(null);
  };

  const clearFilter = (key) => {
    const updated = { ...filters };
    delete updated[key];
    setFilters(updated);
    setCurrentPage(1);
    setFilterDropdown(null);
  };

  // --------------------------
  // FIELD COUNTS
  // --------------------------
  const fieldCounts = useMemo(() => {
    const counts = {};
    tableData.forEach((r) => {
      findReplaceFields.forEach((f) => {
        if (!counts[f.label]) counts[f.label] = 0;
        const val = r[f.field];
        if (incorrect[f.field]?.includes(val)) counts[f.label]++;
      });
    });
    return counts;
  }, [tableData]);

  // --------------------------
  // COLUMN SELECTION
  // --------------------------
  const handleSelectAllColumns = (checked) => {
    const updated = {};
    allColumns.forEach((c) => (updated[c.key] = checked));
    setColumnSelection(updated);
  };

  const handleColumnChange = (key, checked) => {
    setColumnSelection((prev) => ({ ...prev, [key]: checked }));
  };

  const applyColumnSelection = () => {
    const updated = {};
    allColumns.forEach((col) => {
      updated[col.key] = columnSelection[col.key] ?? visibleColumns[col.key];
    });
    setVisibleColumns(updated);
    setColumnPopup(false);
    setTimeout(() => autoFit25Rows(), 0);
  };

  // --------------------------
  // RESIZE HANDLERS
  // --------------------------
  const startResize = (e, key) => {
    resizingRef.current = {
      key,
      startX: e.clientX,
      startWidth: columnWidths[key],
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", stopResize);
  };

  const onMouseMove = useCallback((e) => {
    const r = resizingRef.current;
    if (!r) return;

    const delta = e.clientX - r.startX;
    const newWidth = Math.max(MIN_W, Math.min(MAX_W, r.startWidth + delta));

    setColumnWidths((prev) => ({ ...prev, [r.key]: newWidth }));
  }, []);

  const stopResize = useCallback(() => {
    resizingRef.current = null;
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", stopResize);
  }, [onMouseMove]);

  // --------------------------
  // ROW FOR EDIT
  // --------------------------
  const rowForEdit = editRowId
    ? tableData.find((r) => r.id === editRowId)
    : null;

  const showCC =
    rowForEdit && incorrect.countryCode.includes(rowForEdit.countryCode);
  const showCN =
    rowForEdit && incorrect.countryName.includes(rowForEdit.countryName);
  const showST = rowForEdit && incorrect.state.includes(rowForEdit.state);

  const nothingToFix = rowForEdit && !showCC && !showCN && !showST;

  const isBadCC =
    showCC &&
    incorrect.countryCode.includes((editCountryCode || "").trim());
  const isBadCN =
    showCN &&
    incorrect.countryName.includes((editCountryName || "").trim());
  const isBadST =
    showST && incorrect.state.includes((editState || "").trim());

  // --------------------------
  // RENDER UI
  // --------------------------
  return (
    <div className="view-summary-container with-bottom-scroll" ref={containerRef}>
      {/* HEADER */}
      <div className="summary-header" ref={headerRef}>
        <h2 className="summary-title">View Errors</h2>

        <div className="right-header-block vertical">
          <div className="confidential-tag">CONFIDENTIAL</div>

          {/* COLUMN SELECTOR */}
          <div className="column-toggle">
            <button
              className="dropdown2"
              onClick={() => setColumnPopup(!columnPopup)}
            >
              Hide/Show Columns
            </button>

            {columnPopup && (
              <div className="column-popup">
                <label className="checkbox-option">
                  <input
                    type="checkbox"
                    checked={Object.values(columnSelection).every(Boolean)}
                    onChange={(e) => handleSelectAllColumns(e.target.checked)}
                  />
                  (Select All)
                </label>

                <div className="column-checkbox-list">
                  {allColumns.map((col) => (
                    <label key={col.key} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={
                          columnSelection[col.key] ?? visibleColumns[col.key]
                        }
                        onChange={(e) =>
                          handleColumnChange(col.key, e.target.checked)
                        }
                      />
                      {col.label}
                    </label>
                  ))}
                </div>

                <div className="popup-actions">
                  <button className="btn-blue" onClick={applyColumnSelection}>
                    OK
                  </button>
                  <button
                    className="btn-cancel"
                    onClick={() => setColumnPopup(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="toolbar-inline small-toolbar" ref={toolbarRef}>
        {/* Field select */}
        <select
          value={selectedField}
          onChange={(e) => {
            const label = e.target.value;
            setSelectedField(label);

            if (selectedRowIds.length === 1) {
              const row = tableData.find((r) => r.id === selectedRowIds[0]);
              if (row) {
                const key = labelToField[label];
                if (key) setFindValue(row[key]);
              }
            }
          }}
          className="dropdown xs"
        >
          <option value="">Field</option>
          {findReplaceFields.map((f) => (
            <option key={f.field} value={f.label}>
              {`${f.label} (${fieldCounts[f.label] || 0})`}
            </option>
          ))}
        </select>

        {/* Find value */}
        <input
          type="text"
          placeholder="Value to Replace"
          value={findValue}
          onChange={(e) => setFindValue(e.target.value)}
          className="inputshort xs"
        />

        {/* Replace value */}
        <input
          type="text"
          placeholder="Replace with..."
          value={replaceValue}
          onChange={(e) => setReplaceValue(e.target.value)}
          className="inputshort xs"
        />

        {/* Update button */}
        <button
          className="btn-blue xs"
          onClick={handleBulkUpdate}
          disabled={!selectedField || !replaceValue}
        >
          Update
        </button>

        <HeaderSizeControls containerRef={containerRef} />

        {/* Edit button */}
        <button
          className="btn-edit-one"
          onClick={openEditModal}
          disabled={selectedRowIds.length !== 1}
        >
          Edit
        </button>
      </div>

      {/* TABLE */}
      <div
        className="scrollable-table"
        style={{ overflowX: "hidden", overflowY: "hidden" }}
        ref={viewportRef}
      >
        <table className="summary-table" style={{ minWidth: 1200 }}>
          <thead ref={theadRef}>
            <tr>
              <th style={{ width: 32, minWidth: 32 }} />

              {allColumns
                .filter((c) => visibleColumns[c.key])
                .map((col) => (
                  <th
                    key={col.key}
                    style={{
                      position: "sticky",
                      top: 0,
                      background: "#f4f5f7",
                      width: columnWidths[col.key],
                      minWidth: columnWidths[col.key],
                      maxWidth: MAX_W,
                      zIndex: 1,
                    }}
                  >
                    <div className="header-with-filter">
                      <span>{col.label}</span>

                      <div className="header-icons">
                        {/* SORT */}
                        <span
                          className="sort-arrow"
                          onClick={() => handleSort(col.key)}
                        >
                          {sortConfig.key === col.key ? (
                            sortConfig.direction === "asc" ? (
                              <ChevronUp size={12} />
                            ) : (
                              <ChevronDown size={12} />
                            )
                          ) : (
                            <ChevronsUpDown size={12} />
                          )}
                        </span>

                        {/* FILTER */}
                        <span
                          onClick={(e) => {
                            const anchor = e.currentTarget;
                            setFilterDropdown((prev) =>
                              prev?.key === col.key
                                ? null
                                : { key: col.key, anchor }
                            );
                          }}
                        >
                          <Filter
                            size={12}
                            className={
                              filters[col.key]?.length ? "active-filter" : ""
                            }
                          />
                        </span>

                        {filterDropdown?.key === col.key && (
                          <ColumnFilterPopup
                            columnKey={col.key}
                            data={tableData}
                            selectedValues={filters[col.key] || []}
                            onApply={(vals) => handleFilterOk(col.key, vals)}
                            onClear={() => clearFilter(col.key)}
                            onClose={() => setFilterDropdown(null)}
                            anchorElement={filterDropdown.anchor}
                          />
                        )}
                      </div>

                      <span
                        className="col-resizer"
                        onMouseDown={(e) => startResize(e, col.key)}
                        title="Drag to resize"
                      />
                    </div>
                  </th>
                ))}
            </tr>
          </thead>

          <tbody>
            {tableData.map((row) => (
              <tr
                key={row.id}
                className={row.fullyFixed ? "fully-fixed-row" : ""}
                style={{ height: rowHeight }}
              >
                <td style={{ textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={selectedRowIds.includes(row.id)}
                    onChange={() => toggleRow(row.id)}
                  />
                </td>

                {visibleColumns.errorMessage && (
                  <td
                    style={{
                      width: columnWidths.errorMessage,
                      minWidth: columnWidths.errorMessage,
                    }}
                    className={
                      row.errorMessage !== "—" ? "error-cell" : "ok-cell"
                    }
                  >
                    {row.errorMessage}
                  </td>
                )}

                {visibleColumns.firstName && (
                  <td
                    style={{
                      width: columnWidths.firstName,
                      minWidth: columnWidths.firstName,
                    }}
                  >
                    {row.firstName}
                  </td>
                )}

                {visibleColumns.lastName && (
                  <td
                    style={{
                      width: columnWidths.lastName,
                      minWidth: columnWidths.lastName,
                    }}
                  >
                    {row.lastName}
                  </td>
                )}

                {visibleColumns.countryCode && (
                  <td
                    style={{
                      width: columnWidths.countryCode,
                      minWidth: columnWidths.countryCode,
                    }}
                  >
                    {renderCurrentWithPrev(
                      "countryCode",
                      row.countryCode,
                      row.prevCountryCode
                    )}
                  </td>
                )}

                {visibleColumns.countryName && (
                  <td
                    style={{
                      width: columnWidths.countryName,
                      minWidth: columnWidths.countryName,
                    }}
                  >
                    {renderCurrentWithPrev(
                      "countryName",
                      row.countryName,
                      row.prevCountryName
                    )}
                  </td>
                )}

                {visibleColumns.phone && (
                  <td
                    style={{
                      width: columnWidths.phone,
                      minWidth: columnWidths.phone,
                    }}
                  >
                    {row.phone}
                  </td>
                )}

                {visibleColumns.state && (
                  <td
                    style={{
                      width: columnWidths.state,
                      minWidth: columnWidths.state,
                    }}
                  >
                    {renderCurrentWithPrev(
                      "state",
                      row.state,
                      row.prevState
                    )}
                  </td>
                )}

                {visibleColumns.errorObserved && (
                  <td style={{ width: 120, minWidth: 120 }}>
                    {row.errorObserved}
                  </td>
                )}

                {visibleColumns.errorAge && (
                  <td style={{ width: 120, minWidth: 120 }}>
                    {row.errorAge}
                  </td>
                )}

                {visibleColumns.updatedAt && (
                  <td style={{ width: 160, minWidth: 160 }}>
                    {row.updatedAt}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <BottomPager
        page={currentPage}
        pageSize={rowsPerPage}
        total={totalCount}
        onPageChange={(p) => setCurrentPage(p)}
        onPageSizeChange={(sz) => {
          setRowsPerPage(sz);
          setCurrentPage(1);
        }}
      />

      {/* BOTTOM SCROLLBAR */}
      <div className="bottom-scrollbar-wrapper">
        <SyncedXScrollbar
          viewportRef={viewportRef}
          deps={[currentPage, tableData.length, visibleColumns]}
        />
      </div>
    
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <p>
              Are you sure you want to update <b>{selectedField}</b>?
            </p>
            <div className="modal-actions">
              <button className="btn-blue" onClick={confirmBulkUpdate}>
                Yes
              </button>
              <button
                className="btn-cancel"
                onClick={() => setShowModal(false)}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT ROW MODAL */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h4>Edit Row</h4>

            {nothingToFix && (
              <div className="note-ok">
                This row has no incorrect fields.
              </div>
            )}

            {showCC && (
              <label className={`edit-label ${isBadCC ? "edit-label-error" : ""}`}>
                Country Code
                <input
                  type="text"
                  value={editCountryCode}
                  onChange={(e) => setEditCountryCode(e.target.value)}
                  className={`inputshort xs ${isBadCC ? "edit-input-error" : ""}`}
                />
              </label>
            )}

            {showCN && (
              <label className={`edit-label ${isBadCN ? "edit-label-error" : ""}`}>
                Country Name
                <input
                  type="text"
                  value={editCountryName}
                  onChange={(e) => setEditCountryName(e.target.value)}
                  className={`inputshort xs ${isBadCN ? "edit-input-error" : ""}`}
                />
              </label>
            )}

            {showST && (
              <label className={`edit-label ${isBadST ? "edit-label-error" : ""}`}>
                State
                <input
                  type="text"
                  value={editState}
                  onChange={(e) => setEditState(e.target.value)}
                  className={`inputshort xs ${isBadST ? "edit-input-error" : ""}`}
                />
              </label>
            )}

            <div className="modal-actions">
              <button className="btn-blue" onClick={saveEditRow}>
                Update
              </button>
              <button className="btn-cancel" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
