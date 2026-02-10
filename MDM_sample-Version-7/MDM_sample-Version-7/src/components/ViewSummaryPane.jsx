import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  useLayoutEffect,
} from "react";
import "../styles/ViewSummary.css";
import { ChevronUp, ChevronDown, ChevronsUpDown, Filter } from "lucide-react";
import ColumnFilterPopup from "../components/ColumnFilterPopup";
import SyncedXScrollbar from "../components/SyncedXScrollbar";
import { filterRecordsByValue } from "../components/filterRecordsByValue";
import { toast } from "react-toastify";

import {
  syncReprocessingStatus,
  datasetKeyFrom,
  getReprocessCount,
} from "../components/syncReprocessingStatus";

export default function ViewSummaryPane({ selectedDataset }) {
  // --- toolbar state ---
  const [selectedField, setSelectedField] = useState("");
  const [findValue, setFindValue] = useState("");
  const [replaceValue, setReplaceValue] = useState("");

  // this is the element that scrolls horizontally
  const viewportRef = useRef(null);

  // --- data state ---
  const [tableData, setTableData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedRowIds, setSelectedRowIds] = useState([]);

  // --- filter/modal state ---
  const [filters, setFilters] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState("last30");
  const [showModal, setShowModal] = useState(false);
  const [filterDropdown, setFilterDropdown] = useState(null);
  const [columnPopup, setColumnPopup] = useState(false);
  const [columnSelection, setColumnSelection] = useState({});

  // --- edit single row modal ---
  const [showEditModal, setShowEditModal] = useState(false);
  const [editRowId, setEditRowId] = useState(null);
  const [editCountryCode, setEditCountryCode] = useState("");
  const [editCountryName, setEditCountryName] = useState("");
  const [editState, setEditState] = useState("");

  // --- paging/sorting ---
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  // --- custom dates ---
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  // --- column visibility ---
  const [visibleColumns, setVisibleColumns] = useState({
    errorMessage: true,
    firstName: true,
    lastName: true,
    countryCode: true,
    countryName: true,
    phone: true,
    state: true,
    errorObserved: true,
    errorAge: true,
    updatedAt: true,
  });

  // --- column widths / resizing ---
  const [columnWidths, setColumnWidths] = useState({
    firstName: 130,
    lastName: 140,
    countryCode: 120,
    countryName: 140,
    phone: 140,
    state: 100,
    errorObserved: 120,
    errorAge: 120,
    updatedAt: 160,
    errorMessage: 260,
  });
  const resizingRef = useRef(null);
  const MIN_W = 80;
  const MAX_W = 560;

  // --- row height ---
  const [rowHeight, setRowHeight] = useState(28);
  useEffect(() => {
    document.documentElement.style.setProperty("--row-h", `${rowHeight}px`);
  }, [rowHeight]);

  // --- layout refs ---
  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const topBarRef = useRef(null);
  const toolbarRef = useRef(null);
  const theadRef = useRef(null);

  // --- error rules ---
  const incorrect = {
    countryCode: ["+2", "+3", "+6"],
    countryName: ["XYZ", "NLL"],
    state: ["UNK", "NLL"],
  };

  const calculateErrorAge = (observedDate) => {
    const today = new Date();
    const observed = new Date(observedDate);
    return Math.floor((today - observed) / (1000 * 60 * 60 * 24));
  };

  const buildErrorMessage = (cc, cn, st) => {
    const msgs = [];
    if (incorrect.countryCode.includes(cc)) msgs.push("Incorrect Country Code");
    if (incorrect.countryName.includes(cn)) msgs.push("Incorrect Country Name");
    if (incorrect.state.includes(st)) msgs.push("Incorrect State");
    return msgs.length ? msgs.join(", ") : "—";
  };

  // --- render helper: ALWAYS show "current (previous)" ---
  const valueIsBad = (key, v) => {
    if (key === "countryCode") return incorrect.countryCode.includes(v);
    if (key === "countryName") return incorrect.countryName.includes(v);
    if (key === "state") return incorrect.state.includes(v);
    return false;
  };

  const renderCurrentWithPrev = (key, current, prev) => {
    const currBad = valueIsBad(key, current);
    const prevExists = prev != null && prev !== "";
    const prevBad = prevExists ? valueIsBad(key, prev) : null;

    if (!prevExists) {
      return currBad ? (
        <span className="old-value-red">{current}</span>
      ) : (
        <span className="new-value-green">{current}</span>
      );
    }

    // e.g. +1 (+2) -> current first, previous in parens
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

  // auto-fit rows
  const autoFit25Rows = useCallback(() => {
    if (rowsPerPage !== 25) return;

    const winH =
      window.innerHeight || document.documentElement.clientHeight || 0;
    const containerTop = containerRef.current
      ? containerRef.current.getBoundingClientRect().top
      : 0;

    const headerH = headerRef.current?.offsetHeight || 0;
    const topbarH = topBarRef.current?.offsetHeight || 0;
    const toolbarH = toolbarRef.current?.offsetHeight || 0;
    const theadH = theadRef.current?.offsetHeight || 0;
    const SAFETY = 16;

    const available =
      winH - containerTop - headerH - topbarH - toolbarH - theadH - SAFETY;

    const next = Math.max(24, Math.floor(available / 25));
    if (Number.isFinite(next)) setRowHeight(next);
  }, [rowsPerPage]);

  useLayoutEffect(() => {
    autoFit25Rows();
    window.addEventListener("resize", autoFit25Rows);
    return () => window.removeEventListener("resize", autoFit25Rows);
  }, [autoFit25Rows, selectedDataset, filteredData.length]);

  // resize handlers
  const startResize = (e, key) => {
    const startX = e.clientX;
    const startWidth = columnWidths[key] || 140;
    resizingRef.current = { key, startX, startWidth };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", stopResize);
    e.preventDefault();
    e.stopPropagation();
  };
  const onMouseMove = useCallback((e) => {
    const r = resizingRef.current;
    if (!r) return;
    const delta = e.clientX - r.startX;
    const nextW = Math.max(MIN_W, Math.min(MAX_W, r.startWidth + delta));
    setColumnWidths((prev) => ({ ...prev, [r.key]: nextW }));
  }, []);
  const stopResize = useCallback(() => {
    resizingRef.current = null;
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", stopResize);
  }, [onMouseMove]);

  const makeId = (type, i) => `${selectedDataset?.id || "ds"}-${type}-${i}`;

  // seed mock rows
  useEffect(() => {
    if (!selectedDataset) return;

    const totalErrors = selectedDataset.errorCount || 28;
    if (totalErrors === 0) {
      setTableData([]);
      setFilteredData([]);
      setSelectedRowIds([]);
      return;
    }

    const c1 = Math.ceil(totalErrors * 0.35);
    const c2 = Math.ceil(totalErrors * 0.35);
    const c3 = totalErrors - c1 - c2;

    const baseNames = [
      ["James", "Walker"],
      ["Sophia", "Garcia"],
      ["Olivia", "Davis"],
      ["Liam", "Robinson"],
      ["Mason", "Moore"],
      ["Ava", "Allen"],
      ["Noah", "Clark"],
      ["Emma", "Miller"],
      ["Lucas", "Lewis"],
      ["Mia", "Thompson"],
    ];

    const gen = (count, type) =>
      Array.from({ length: count }, (_, i) => {
        const daysAgo = Math.floor(Math.random() * 30);
        const observedDate = new Date();
        observedDate.setDate(observedDate.getDate() - daysAgo);

        const formattedObservedDate = observedDate.toLocaleDateString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "2-digit",
        });

        let cc = type === "countryCode" ? incorrect.countryCode[i % 3] : "+1";
        let cn = type === "countryName" ? incorrect.countryName[i % 2] : "USA";
        let st = type === "state" ? incorrect.state[i % 2] : "MI";

        if (Math.random() < 0.2) {
          cc = incorrect.countryCode[i % 3];
          cn = incorrect.countryName[i % 2];
        }

        const errorMessage = buildErrorMessage(cc, cn, st);

        return {
          id: makeId(type, i),
          firstName: baseNames[i % baseNames.length][0],
          lastName: baseNames[i % baseNames.length][1],
          countryCode: cc,
          countryName: cn,
          phone: `98184${i}981${i}`,
          state: st,
          errorObserved: formattedObservedDate,
          errorAge: calculateErrorAge(observedDate),
          updatedAt: "",
          fixed: false,
          fullyFixed: false,
          highlight: false,
          cellHighlightKey: null,
          errorMessage,
          prevCountryCode: "",
          prevCountryName: "",
          prevState: "",
        };
      });

    const generated = [
      ...gen(c1, "countryCode"),
      ...gen(c2, "countryName"),
      ...gen(c3, "state"),
    ];

    setTableData(generated);
    setFilteredData(generated);
    setSelectedRowIds([]);
    setCurrentPage(1);
    setRowsPerPage(25);
    setTimeout(() => autoFit25Rows(), 0);
  }, [selectedDataset, autoFit25Rows]);

  // counts for field dropdown
  const fieldCounts = useMemo(() => {
    const counts = { "Country Code": 0, "Country Name": 0, State: 0 };
    tableData.forEach((r) => {
      if (incorrect.countryCode.includes(r.countryCode))
        counts["Country Code"]++;
      if (incorrect.countryName.includes(r.countryName))
        counts["Country Name"]++;
      if (incorrect.state.includes(r.state)) counts["State"]++;
    });
    return counts;
  }, [tableData]);

  // filter apply
  const applyFilters = (active) => {
    const filtered = tableData.filter((row) =>
      Object.entries(active).every(([key, allowed]) =>
        allowed.length ? allowed.includes(String(row[key])) : true
      )
    );
    setFilteredData(filtered);
    setCurrentPage(1);
    setTimeout(() => autoFit25Rows(), 0);
  };

  const handleFilterOk = (key, values) => {
    setFilters((prev) => {
      const updated = { ...prev, [key]: values };
      applyFilters(updated);
      return updated;
    });
    setFilterDropdown(null);
  };

  const clearFilter = (key) => {
    const updated = { ...filters };
    delete updated[key];
    setFilters(updated);
    setFilteredData(tableData);
    setFilterDropdown(null);
    setTimeout(() => autoFit25Rows(), 0);
  };

  // checkbox select
  const toggleRow = (id) => {
    setSelectedRowIds((prev) =>
      prev.length === 1 && prev[0] === id ? [] : [id]
    );

    const row = tableData.find((r) => r.id === id);
    if (row && selectedField) {
      if (selectedField === "Country Code") setFindValue(row.countryCode);
      if (selectedField === "Country Name") setFindValue(row.countryName);
      if (selectedField === "State") setFindValue(row.state);
    }
  };

  // bulk update
  const handleBulkUpdate = () => {
    if (!selectedField || !replaceValue) {
      toast.warning("Please select a field and enter 'Replace with...' value.");
      return;
    }
    if (selectedRowIds.length === 0 && !findValue) {
      toast.warning("Select a row OR provide 'Value to Replace'.");
      return;
    }
    setShowModal(true);
  };

  const confirmBulkUpdate = () => {
    setShowModal(false);

    const now = new Date();
    const formattedDateTime = now.toLocaleString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    const keyMap = {
      "Country Code": "countryCode",
      "Country Name": "countryName",
      State: "state",
    };
    const key = keyMap[selectedField];
    if (!key) return;

    const beforeFixed = tableData.filter((r) => r.fullyFixed).length;

    const updatedData = tableData.map((r) => {
      const shouldUpdateFromSelection =
        selectedRowIds.length > 0 ? selectedRowIds.includes(r.id) : false;
      const shouldUpdateFromFind =
        selectedRowIds.length === 0 && findValue && r[key] === findValue;

      if (shouldUpdateFromSelection || shouldUpdateFromFind) {
        const next = { ...r };

        // always set previous to the value *before* this change
        if (key === "countryCode") next.prevCountryCode = r.countryCode;
        if (key === "countryName") next.prevCountryName = r.countryName;
        if (key === "state") next.prevState = r.state;

        next[key] = replaceValue;
        next.updatedAt = formattedDateTime;
        next.highlight = true;
        next.cellHighlightKey = key;

        const finalCC = key === "countryCode" ? replaceValue : next.countryCode;
        const finalCN = key === "countryName" ? replaceValue : next.countryName;
        const finalST = key === "state" ? replaceValue : next.state;
        next.errorMessage = buildErrorMessage(finalCC, finalCN, finalST);

        const allCorrect =
          !incorrect.countryCode.includes(finalCC) &&
          !incorrect.countryName.includes(finalCN) &&
          !incorrect.state.includes(finalST);

        next.fixed = true;
        next.fullyFixed = allCorrect;

        return next;
      }
      return r;
    });

    setTableData(updatedData);
    setFilteredData(updatedData);
    setSelectedRowIds([]);

    const afterFixed = updatedData.filter((r) => r.fullyFixed).length;
    const fixedCountThisAction = Math.max(0, afterFixed - beforeFixed);

    if (fixedCountThisAction > 0 && selectedDataset) {
      const datasetKey = datasetKeyFrom(selectedDataset);
      syncReprocessingStatus(datasetKey, fixedCountThisAction);
      const currentTotal = getReprocessCount(datasetKey) || 0;
      toast.info(`${currentTotal}/${updatedData.length} flagged for reprocessing`);
    } else {
      toast.success("Data updated.");
    }

    setFindValue("");
    setTimeout(() => autoFit25Rows(), 0);
  };

  // single row edit
  const openEditModal = () => {
    if (selectedRowIds.length !== 1) return;
    const rowId = selectedRowIds[0];
    const row = tableData.find((r) => r.id === rowId);
    if (!row) return;
    setEditRowId(rowId);
    setEditCountryCode(row.countryCode || "");
    setEditCountryName(row.countryName || "");
    setEditState(row.state || "");
    setShowEditModal(true);
  };

  const saveEditRow = () => {
    if (!editRowId) return;

    const now = new Date();
    const formattedDateTime = now.toLocaleString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    let beforeFixed = tableData.filter((r) => r.fullyFixed).length;

    const updatedData = tableData.map((r) => {
      if (r.id !== editRowId) return r;

      const finalCC = editCountryCode || r.countryCode;
      const finalCN = editCountryName || r.countryName;
      const finalST = editState || r.state;

      const updated = {
        ...r,
        // previous values always reflect the value *before* this save
        prevCountryCode:
          r.countryCode !== finalCC ? r.countryCode : r.prevCountryCode,
        prevCountryName:
          r.countryName !== finalCN ? r.countryName : r.prevCountryName,
        prevState: r.state !== finalST ? r.state : r.prevState,
        countryCode: finalCC,
        countryName: finalCN,
        state: finalST,
        updatedAt: formattedDateTime,
        highlight: true,
        cellHighlightKey: null,
      };

      updated.errorMessage = buildErrorMessage(finalCC, finalCN, finalST);

      const allCorrect =
        !incorrect.countryCode.includes(finalCC) &&
        !incorrect.countryName.includes(finalCN) &&
        !incorrect.state.includes(finalST);

      updated.fixed = true;
      updated.fullyFixed = allCorrect;

      return updated;
    });

    setTableData(updatedData);
    setFilteredData(updatedData);

    const afterFixed = updatedData.filter((r) => r.fullyFixed).length;
    const fixedCountThisAction = Math.max(0, afterFixed - beforeFixed);
    if (fixedCountThisAction > 0 && selectedDataset) {
      const datasetKey = datasetKeyFrom(selectedDataset);
      syncReprocessingStatus(datasetKey, fixedCountThisAction);
      const currentTotal = getReprocessCount(datasetKey) || 0;
      toast.info(`${currentTotal}/${updatedData.length} flagged for reprocessing`);
    } else {
      toast.success("Row updated.");
    }

    setShowEditModal(false);
    setEditRowId(null);
    setSelectedRowIds([editRowId]);
  };

  const cancelEditRow = () => {
    setShowEditModal(false);
    setEditRowId(null);
  };

  // sorting
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc")
      direction = "desc";
    setSortConfig({ key, direction });

    const sorted = [...filteredData].sort((a, b) => {
      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    });
    setFilteredData(sorted);
    setTimeout(() => autoFit25Rows(), 0);
  };

  // paging
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const nextPage = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);
  const prevPage = () =>
    currentPage > 1 && setCurrentPage(currentPage - 1);

  // columns
  const allColumns = [
    { key: "errorMessage", label: "Error Message" },
    { key: "firstName", label: "First Name" },
    { key: "lastName", label: "Last Name" },
    { key: "countryCode", label: "Country Code" },
    { key: "countryName", label: "Country Name" },
    { key: "phone", label: "Phone" },
    { key: "state", label: "State" },
    { key: "errorObserved", label: "Error Observed" },
    { key: "errorAge", label: "Error Age (Days)" },
    { key: "updatedAt", label: "Updated Date/Time" },
  ];

  const handleSelectAllColumns = (checked) => {
    const updated = {};
    allColumns.forEach((col) => (updated[col.key] = checked));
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

  // custom date filter
  const applyCustomDateFilter = () => {
    if (!customStartDate || !customEndDate) {
      toast.warning("Please select both start and end dates.");
      return;
    }
    const start = new Date(customStartDate);
    const end = new Date(customEndDate);

    const filtered = tableData.filter((row) => {
      const observed = new Date(row.errorObserved);
      return observed >= start && observed <= end;
    });

    setFilteredData(filtered);
    setCurrentPage(1);
    toast.success(
      `Showing records from ${start.toLocaleDateString()} to ${end.toLocaleDateString()}`
    );
    setTimeout(() => autoFit25Rows(), 0);
  };

  const scrollStyle = { overflowX: "hidden", overflowY: "hidden" };

  const rowForEdit = editRowId
    ? tableData.find((r) => r.id === editRowId)
    : null;
  const showCC = rowForEdit
    ? incorrect.countryCode.includes(rowForEdit.countryCode)
    : false;
  const showCN = rowForEdit
    ? incorrect.countryName.includes(rowForEdit.countryName)
    : false;
  const showST = rowForEdit ? incorrect.state.includes(rowForEdit.state) : false;
  const nothingToFix = rowForEdit && !showCC && !showCN && !showST;
  const isBadCC =
    showCC && incorrect.countryCode.includes((editCountryCode || "").trim());
  const isBadCN =
    showCN && incorrect.countryName.includes((editCountryName || "").trim());
  const isBadST =
    showST && incorrect.state.includes((editState || "").trim());

  return (
    <div className="view-summary-container with-bottom-scroll" ref={containerRef}>
      {/* HEADER */}
      <div className="summary-header" ref={headerRef}>
        <h2 className="summary-title">View Errors: CRM Contact Directory</h2>

        <div className="right-header-block vertical">
          <div className="confidential-tag">CONFIDENTIAL</div>
          <div className="column-toggle">
            <button
              className="dropdown2"
              onClick={() => setColumnPopup(!columnPopup)}
            >
              Hide/Show Columns
            </button>
            {columnPopup && (
              <div className="column-popup">
                <input
                  type="text"
                  placeholder="Search"
                  className="filter-search"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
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

      {/* Pagination / Top bar */}
      <div className="pagination-top-bar" ref={topBarRef}>
        <span className="range-text" />
        <div className="page-options">
          <span>Rows per page:</span>
          <select
            className="page-size"
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setCurrentPage(1);
              setTimeout(() => autoFit25Rows(), 0);
            }}
          >
            {[25, 50, 100, 200].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>

          <span className="page-range">
            {indexOfFirstRow + 1}–
            {Math.min(indexOfLastRow, filteredData.length)} of{" "}
            {filteredData.length}
          </span>
          <button
            onClick={prevPage}
            disabled={currentPage === 1}
            className="nav-btn"
          >
            ◀
          </button>
          <button
            onClick={nextPage}
            disabled={currentPage === totalPages}
            className="nav-btn"
          >
            ▶
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar-inline small-toolbar" ref={toolbarRef}>
        <select
          value={selectedField}
          onChange={(e) => {
            const field = e.target.value.split(" (")[0];
            setSelectedField(field);

            if (selectedRowIds.length === 1) {
              const theRow = tableData.find((r) => r.id === selectedRowIds[0]);
              if (theRow) {
                if (field === "Country Code") setFindValue(theRow.countryCode);
                if (field === "Country Name") setFindValue(theRow.countryName);
                if (field === "State") setFindValue(theRow.state);
              }
            }
          }}
          className="dropdown xs"
        >
          <option value="">Field</option>
          {Object.entries(fieldCounts).map(([f, c]) => (
            <option key={f} value={f}>{`${f} (${c})`}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Value to Replace"
          value={findValue}
          onChange={(e) => {
            const value = e.target.value;
            setFindValue(value);
            if (value && selectedField && selectedRowIds.length === 0) {
              const filtered = filterRecordsByValue(
                tableData,
                selectedField,
                value
              );
              setFilteredData(filtered);
              setCurrentPage(1);
            } else {
              setFilteredData(tableData);
            }
            setTimeout(() => autoFit25Rows(), 0);
          }}
          className="inputshort xs"
        />

        <input
          type="text"
          placeholder="Replace with..."
          value={replaceValue}
          onChange={(e) => setReplaceValue(e.target.value)}
          className="inputshort xs"
        />

        <button
          className="btn-blue xs"
          onClick={handleBulkUpdate}
          disabled={!selectedField || !replaceValue}
        >
          Update
        </button>

        {/* Date range */}
        <div className="date-filter-group">
          <select
            className="dropdown xs"
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              setCustomStartDate("");
              setCustomEndDate("");
            }}
          >
            <option value="last30">Date Range</option>
            <option value="custom">Custom</option>
          </select>

          {dateRange === "custom" && (
            <div className="custom-date-inputs">
              <input
                type="date"
                className="date-input"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
              />
              <input
                type="date"
                className="date-input"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
              />
              <button className="btn-blue xs" onClick={applyCustomDateFilter}>
                Apply
              </button>
            </div>
          )}
        </div>

        <button
          className="btn-edit-one"
          onClick={openEditModal}
          disabled={selectedRowIds.length !== 1}
        >
          Edit
        </button>
      </div>

      {/* DATA TABLE */}
      <div
        className="scrollable-table"
        style={scrollStyle}
        ref={viewportRef}
      >
        <table
          className="summary-table"
          style={{ minWidth: 1200 }}
        >
          <thead ref={theadRef}>
            <tr>
              <th style={{ width: 32, minWidth: 32 }} />
              {allColumns
                .filter((col) => visibleColumns[col.key])
                .map((col) => (
                  <th
                    key={col.key}
                    data-col={col.key}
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
                        <span
                          className="sort-arrow"
                          onClick={() => handleSort(col.key)}
                        >
                          {sortConfig.key === col.key ? (
                            sortConfig.direction === "asc" ? (
                              <ChevronUp size={12} strokeWidth={2} />
                            ) : (
                              <ChevronDown size={12} strokeWidth={2} />
                            )
                          ) : (
                            <ChevronsUpDown size={12} strokeWidth={2} />
                          )}
                        </span>
                        <span
                          onClick={(e) => {
                            const anchor = e.currentTarget;
                            setFilterDropdown((prev) =>
                              prev && prev.key === col.key
                                ? null
                                : { key: col.key, anchor }
                            );
                          }}
                        >
                          <Filter
                            size={12}
                            className={`filter-icon ${
                              filters[col.key]?.length ? "active-filter" : ""
                            }`}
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
            {currentRows.map((row, i) => (
              <tr
                key={row.id || i}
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
                    {row.errorMessage || "—"}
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
                    className={
                      row.highlight && row.cellHighlightKey === "countryCode"
                        ? "cell-highlight"
                        : ""
                    }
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
                    className={
                      row.highlight && row.cellHighlightKey === "countryName"
                        ? "cell-highlight"
                        : ""
                    }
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
                    className={
                      row.highlight && row.cellHighlightKey === "state"
                        ? "cell-highlight"
                        : ""
                    }
                  >
                    {renderCurrentWithPrev("state", row.state, row.prevState)}
                  </td>
                )}

                {visibleColumns.errorObserved && (
                  <td
                    style={{
                      width: columnWidths.errorObserved,
                      minWidth: columnWidths.errorObserved,
                    }}
                  >
                    {row.errorObserved}
                  </td>
                )}

                {visibleColumns.errorAge && (
                  <td
                    style={{
                      width: columnWidths.errorAge,
                      minWidth: columnWidths.errorAge,
                    }}
                  >
                    {row.errorAge}
                  </td>
                )}

                {visibleColumns.updatedAt && (
                  <td
                    style={{
                      width: columnWidths.updatedAt,
                      minWidth: columnWidths.updatedAt,
                    }}
                  >
                    {row.updatedAt}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* BOTTOM custom scrollbar - anchored at bottom of the page */}
      <div className="bottom-scrollbar-wrapper">
        <SyncedXScrollbar
          viewportRef={viewportRef}
          deps={[currentPage, currentRows.length, allColumns.length]}
        />
      </div>

      {/* Bulk Confirmation Modal */}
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

      {/* Single Row Edit Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h4 style={{ marginBottom: 8 }}>Edit Row</h4>

            {nothingToFix && (
              <div className="note-ok" style={{ marginBottom: 8 }}>
                This row has no incorrect fields right now.
              </div>
            )}

            {showCC && (
              <label className={`edit-label ${isBadCC ? "edit-label-error" : ""}`}>
                Country Code
                <input
                  type="text"
                  value={editCountryCode}
                  onChange={(e) => setEditCountryCode(e.target.value)}
                  className={`inputshort xs edit-input ${
                    isBadCC ? "edit-input-error" : ""
                  }`}
                  style={{ width: "100%", marginTop: 3, marginBottom: 2 }}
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
                  className={`inputshort xs edit-input ${
                    isBadCN ? "edit-input-error" : ""
                  }`}
                  style={{ width: "100%", marginTop: 3, marginBottom: 2 }}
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
                  className={`inputshort xs edit-input ${
                    isBadST ? "edit-input-error" : ""
                  }`}
                  style={{ width: "100%", marginTop: 3, marginBottom: 2 }}
                />
              </label>
            )}

            <div className="modal-actions">
              <button className="btn-blue" onClick={saveEditRow}>
                Update
              </button>
              <button className="btn-cancel" onClick={cancelEditRow}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
