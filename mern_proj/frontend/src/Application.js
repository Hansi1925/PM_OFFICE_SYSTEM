import * as React from "react";
import {
  TextField,
  Button,
  Grid,
  Typography,
  Box,
  Paper,
  MenuItem,
  LinearProgress,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

/** --- Options --- */
const STATUS_OPTS = ["New", "In Progress", "Completed", "Rejected"];
const LEVEL_OPTS = ["National", "Provincial", "Council", "Division"];
const MINISTRY_OPTS = ["PMO", "Finance", "Education", "Health"];
const PROVINCE_OPTS = [
  "Western",
  "Central",
  "Southern",
  "Northern",
  "Eastern",
  "North Western",
  "North Central",
  "Uva",
  "Sabaragamuwa",
];
const COUNCILS_BY_PROVINCE = {
  Western: ["Colombo MC", "Gampaha UC", "Kalutara UC"],
  Central: ["Kandy MC", "Matale UC", "Nuwara Eliya UC"],
  Southern: ["Galle MC", "Matara MC", "Hambantota UC"],
  Northern: ["Jaffna MC", "Kilinochchi UC"],
  Eastern: ["Trincomalee UC", "Batticaloa MC"],
  "North Western": ["Kurunegala MC", "Puttalam UC"],
  "North Central": ["Anuradhapura MC", "Polonnaruwa UC"],
  Uva: ["Badulla MC", "Monaragala UC"],
  Sabaragamuwa: ["Ratnapura MC", "Kegalle UC"],
};

/** --- Required field list --- */
const REQUIRED = [
  "rrpcDate",
  "letterDate",
  "referenceNo",
  "ministry",
  "province",
  "level",
  "coordOfficerName",
  "coordOfficerTel",
  "approvedCarder",
  "existingCarder",
  "status",
];

export default function Application() {
  /** --- Form state --- */
  const [form, setForm] = React.useState({
    rrpcDate: null,
    letterDate: null,
    referenceNo: "",
    ministry: "",
    province: "",
    council: "",
    level: "",
    coordOfficerName: "",
    coordOfficerWhatsapp: "",
    coordOfficerTel: "",
    approvedCarder: "",
    existingCarder: "",
    vacanciesRetirement: "",
    actionTaken: "",
    status: "New",
    remarks: "",
    attachmentName: "",
  });

  /** --- Validation state --- */
  const [touched, setTouched] = React.useState({});
  const [errors, setErrors] = React.useState({});

  /** --- Table state --- */
  const [rows, setRows] = React.useState([]);
  const [autoId, setAutoId] = React.useState(1);

  /** --- Derived: council options depend on province --- */
  const councilOptions = form.province ? COUNCILS_BY_PROVINCE[form.province] || [] : [];

  /** --- Auto-calc vacancies = approved - existing --- */
  React.useEffect(() => {
    const a = Number(form.approvedCarder || 0);
    const e = Number(form.existingCarder || 0);
    const v = a - e;
    setForm((f) => ({
      ...f,
      vacanciesRetirement: Number.isFinite(v) ? String(v) : "",
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.approvedCarder, form.existingCarder]);

  /** --- Completion (for progress bar) --- */
  const completion = React.useMemo(() => {
    const filled = REQUIRED.filter((k) => {
      const v = form[k];
      if (v === null) return false;
      if (typeof v === "string") return v.trim() !== "";
      return Boolean(v);
    }).length;
    return Math.round((filled / REQUIRED.length) * 100);
  }, [form]);

  /** --- Helpers --- */
  const markTouched = (k) => setTouched((t) => ({ ...t, [k]: true }));
  const setField = (k) => (e) => {
    const value = e?.target?.value ?? e;
    setForm((f) => ({ ...f, [k]: value }));
  };
  const setDate = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  /** --- Validation --- */
  const validate = () => {
    const e = {};
    REQUIRED.forEach((k) => {
      const v = form[k];
      if (v === null || (typeof v === "string" && v.trim() === "")) {
        e[k] = "Required";
      }
    });
    if (form.coordOfficerTel && !/^[0-9+()\-\s]{6,}$/.test(form.coordOfficerTel)) {
      e.coordOfficerTel = "Invalid phone number";
    }
    if (form.coordOfficerWhatsapp && !/^[0-9+()\-\s]{6,}$/.test(form.coordOfficerWhatsapp)) {
      e.coordOfficerWhatsapp = "Invalid WhatsApp number";
    }
    const a = Number(form.approvedCarder || 0);
    const ex = Number(form.existingCarder || 0);
    if (Number.isFinite(a) && Number.isFinite(ex) && ex > a) {
      e.existingCarder = "Existing cannot exceed Approved";
    }
    setErrors(e);
    return e;
  };

  const scrollToFirstError = (e) => {
    const first = Object.keys(e)[0];
    if (!first) return;
    const el = document.querySelector(`[data-field="${first}"]`) || document.querySelector(`[name="${first}"]`);
    if (el?.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  /** --- Save handler --- */
  const handleSaveApplication = () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      // mark all as touched so errors show
      const allTouched = REQUIRED.reduce((acc, k) => ((acc[k] = true), acc), {});
      setTouched((t) => ({ ...t, ...allTouched }));
      scrollToFirstError(e);
      return;
    }
    const newRow = {
      id: autoId,
      rrpcDate: form.rrpcDate ? dayjs(form.rrpcDate).format("YYYY-MM-DD") : "",
      letterDate: form.letterDate ? dayjs(form.letterDate).format("YYYY-MM-DD") : "",
      referenceNo: form.referenceNo.trim(),
      ministry: form.ministry || "",
      province: form.province || "",
      council: form.council || "",
      level: form.level || "",
      coordOfficerName: form.coordOfficerName.trim(),
      coordOfficerWhatsapp: form.coordOfficerWhatsapp.trim(),
      coordOfficerTel: form.coordOfficerTel.trim(),
      approvedCarder: Number(form.approvedCarder) || 0,
      existingCarder: Number(form.existingCarder) || 0,
      vacanciesRetirement: Number(form.vacanciesRetirement) || 0,
      actionTaken: form.actionTaken.trim(),
      status: form.status || "New",
      remarks: form.remarks.trim(),
      attachmentName: form.attachmentName || "",
    };
    setRows((prev) => [newRow, ...prev]);
    setAutoId((n) => n + 1);

    // reset form (keep status default)
    setForm({
      rrpcDate: null,
      letterDate: null,
      referenceNo: "",
      ministry: "",
      province: "",
      council: "",
      level: "",
      coordOfficerName: "",
      coordOfficerWhatsapp: "",
      coordOfficerTel: "",
      approvedCarder: "",
      existingCarder: "",
      vacanciesRetirement: "",
      actionTaken: "",
      status: "New",
      remarks: "",
      attachmentName: "",
    });
    setTouched({});
    setErrors({});
  };

  /** --- Attachment --- */
  const handleAttach = (e) => {
    const file = e.target.files?.[0];
    setForm((f) => ({ ...f, attachmentName: file ? file.name : "" }));
  };

  /** --- Columns --- */
  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    // Dates & reference
    { field: "rrpcDate", headerName: "RRPC Date", width: 120 },
    { field: "letterDate", headerName: "Letter Date", width: 120 },
    { field: "referenceNo", headerName: "Reference No", width: 150 },
    // Administrative
    { field: "ministry", headerName: "Ministry", width: 130 },
    { field: "province", headerName: "Province", width: 130 },
    { field: "council", headerName: "Council", width: 160 },
    { field: "level", headerName: "Level", width: 120 },
    // Officer
    { field: "coordOfficerName", headerName: "Officer Name", width: 160 },
    { field: "coordOfficerWhatsapp", headerName: "Officer WhatsApp", width: 160 },
    { field: "coordOfficerTel", headerName: "Officer Tel", width: 140 },
    // Numbers
    { field: "approvedCarder", headerName: "Approved", type: "number", width: 110 },
    { field: "existingCarder", headerName: "Existing", type: "number", width: 110 },
    { field: "vacanciesRetirement", headerName: "Vacancies (Ret.)", type: "number", width: 140 },
    // Others
    { field: "actionTaken", headerName: "Action Taken", width: 160 },
    { field: "status", headerName: "Status", width: 130 },
    { field: "remarks", headerName: "Remarks", width: 220, renderCell: (params) => (
      <div title={params.value || ""} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
        {params.value}
      </div>
    )
  },
    { field: "attachmentName", headerName: "Attachment", width: 180 },
  ];

  /** --- Field props (error + helper) --- */
  const reqErr = (k) => touched[k] && errors[k];
  const helper = (k, alt) => (touched[k] && errors[k]) ? errors[k] : (alt || "");

  /** --- Field components --- */
  const RequiredLabel = ({ children }) => (
    <span className="required">{children}</span>
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box>
        {/* Progress / status */}
        <Paper elevation={0} sx={{ p: 2, mb: 2, borderRadius: 2, border: "1px solid #eee" }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Application Form
              </Typography>
              <LinearProgress variant="determinate" value={completion} />
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                {completion}% complete
              </Typography>
            </Grid>
            <Grid item xs={12} md={6} textAlign={{ xs: "left", md: "right" }}>
              <Tooltip title="Form status">
                <Chip label={form.status || "New"} color="primary" variant="outlined" />
              </Tooltip>
            </Grid>
          </Grid>
        </Paper>

        {/* Form Sections */}
        <Paper elevation={0} sx={{ p: 2, mb: 2, borderRadius: 2, border: "1px solid #eee" }}>
          {/* Dates & Reference */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Dates & Reference</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <DatePicker
                    label={<RequiredLabel>RRPC Date</RequiredLabel>}
                    value={form.rrpcDate}
                    onChange={setDate("rrpcDate")}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: Boolean(reqErr("rrpcDate")),
                        helperText: helper("rrpcDate"),
                        inputProps: { "data-field": "rrpcDate" },
                        onBlur: () => markTouched("rrpcDate"),
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <DatePicker
                    label={<RequiredLabel>Letter Date</RequiredLabel>}
                    value={form.letterDate}
                    onChange={setDate("letterDate")}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: Boolean(reqErr("letterDate")),
                        helperText: helper("letterDate"),
                        inputProps: { "data-field": "letterDate" },
                        onBlur: () => markTouched("letterDate"),
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label={<RequiredLabel>Reference No</RequiredLabel>}
                    value={form.referenceNo}
                    onChange={setField("referenceNo")}
                    onBlur={() => markTouched("referenceNo")}
                    fullWidth
                    size="small"
                    name="referenceNo"
                    error={Boolean(reqErr("referenceNo"))}
                    helperText={helper("referenceNo")}
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Administrative */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Administrative Details</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <TextField
                    label={<RequiredLabel>Ministry</RequiredLabel>}
                    select
                    value={form.ministry}
                    onChange={setField("ministry")}
                    onBlur={() => markTouched("ministry")}
                    fullWidth size="small" name="ministry"
                    error={Boolean(reqErr("ministry"))}
                    helperText={helper("ministry")}
                  >
                    {MINISTRY_OPTS.map((x) => (
                      <MenuItem key={x} value={x}>{x}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    label={<RequiredLabel>Province</RequiredLabel>}
                    select
                    value={form.province}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, province: e.target.value, council: "" }));
                    }}
                    onBlur={() => markTouched("province")}
                    fullWidth size="small" name="province"
                    error={Boolean(reqErr("province"))}
                    helperText={helper("province")}
                  >
                    {PROVINCE_OPTS.map((x) => (
                      <MenuItem key={x} value={x}>{x}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    label="Council"
                    select
                    value={form.council}
                    onChange={setField("council")}
                    fullWidth size="small" name="council"
                    helperText={form.province ? "" : "Select a province first"}
                    disabled={!form.province}
                  >
                    {councilOptions.map((x) => (
                      <MenuItem key={x} value={x}>{x}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField
                    label={<RequiredLabel>Level</RequiredLabel>}
                    select
                    value={form.level}
                    onChange={setField("level")}
                    onBlur={() => markTouched("level")}
                    fullWidth size="small" name="level"
                    error={Boolean(reqErr("level"))}
                    helperText={helper("level")}
                  >
                    {LEVEL_OPTS.map((x) => (
                      <MenuItem key={x} value={x}>{x}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Officer */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Coordinating Officer</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    label={<RequiredLabel>Officer Name</RequiredLabel>}
                    value={form.coordOfficerName}
                    onChange={setField("coordOfficerName")}
                    onBlur={() => markTouched("coordOfficerName")}
                    fullWidth size="small" name="coordOfficerName"
                    error={Boolean(reqErr("coordOfficerName"))}
                    helperText={helper("coordOfficerName")}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="Officer WhatsApp"
                    value={form.coordOfficerWhatsapp}
                    onChange={setField("coordOfficerWhatsapp")}
                    onBlur={() => markTouched("coordOfficerWhatsapp")}
                    fullWidth size="small" name="coordOfficerWhatsapp"
                    error={Boolean(touched.coordOfficerWhatsapp && errors.coordOfficerWhatsapp)}
                    helperText={helper("coordOfficerWhatsapp")}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label={<RequiredLabel>Officer Tel</RequiredLabel>}
                    value={form.coordOfficerTel}
                    onChange={setField("coordOfficerTel")}
                    onBlur={() => markTouched("coordOfficerTel")}
                    fullWidth size="small" name="coordOfficerTel"
                    error={Boolean(reqErr("coordOfficerTel"))}
                    helperText={helper("coordOfficerTel")}
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Carder numbers */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Carder Numbers</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    label={<RequiredLabel>All Approved Carder</RequiredLabel>}
                    value={form.approvedCarder}
                    onChange={setField("approvedCarder")}
                    onBlur={() => markTouched("approvedCarder")}
                    type="number" fullWidth size="small" name="approvedCarder"
                    error={Boolean(reqErr("approvedCarder"))}
                    helperText={helper("approvedCarder")}
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label={<RequiredLabel>All Existing Carder</RequiredLabel>}
                    value={form.existingCarder}
                    onChange={setField("existingCarder")}
                    onBlur={() => markTouched("existingCarder")}
                    type="number" fullWidth size="small" name="existingCarder"
                    error={Boolean(reqErr("existingCarder")) || Boolean(errors.existingCarder)}
                    helperText={helper("existingCarder")}
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="All Vacancies (due to retirement)"
                    value={form.vacanciesRetirement}
                    onChange={setField("vacanciesRetirement")}
                    type="number" fullWidth size="small" name="vacanciesRetirement"
                    inputProps={{ readOnly: true }}
                    helperText="Auto-calculated"
                  />
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Status / Remarks / Attachment */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>Status, Remarks & Attachment</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={3}>
                  <TextField
                    label={<RequiredLabel>Status</RequiredLabel>}
                    select
                    value={form.status}
                    onChange={setField("status")}
                    onBlur={() => markTouched("status")}
                    fullWidth size="small" name="status"
                    error={Boolean(reqErr("status"))}
                    helperText={helper("status")}
                  >
                    {STATUS_OPTS.map((x) => (
                      <MenuItem key={x} value={x}>{x}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Remarks"
                    value={form.remarks}
                    onChange={setField("remarks")}
                    fullWidth size="small" name="remarks"
                    multiline minRows={2}
                  />
                </Grid>
                <Grid item xs={12} md={3}>
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<UploadFileIcon />}
                    fullWidth
                  >
                    {form.attachmentName ? `Attached: ${form.attachmentName}` : "Attach File"}
                    <input hidden type="file" onChange={handleAttach} />
                  </Button>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Actions */}
          <Box className="btn-row" sx={{ mt: 2 }}>
            <Button
              variant="contained"
              color="secondary"
              sx={{ backgroundColor: "rgba(197, 96, 2, 1)" }}
              onClick={handleSaveApplication}
            >
              SAVE APPLICATION
            </Button>
          </Box>
        </Paper>

        {/* Table */}
        <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: "1px solid #eee" }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Application Carder Details
          </Typography>
          <div style={{ width: "100%", overflowX: "auto" }}>
          <div style={{ minWidth: 1400 }}>
            <DataGrid
              rows={rows}
              columns={columns}
              autoHeight
              disableRowSelectionOnClick
              slots={{ toolbar: GridToolbar }}
              pagination
              pageSizeOptions={[10, 25, 50, 100]}

              // Show everything; no columns hidden by default
              initialState={{
                pagination: { paginationModel: { pageSize: 10, page: 0 } },
                density: "compact",
              }}

              // Nicer header & row height for dense data
              columnHeaderHeight={40}
              rowHeight={40}

              // Better performance for many columns
              checkboxSelection={false}
            />
          </div>
        </div>

        </Paper>
      </Box>
    </LocalizationProvider>
  );
}
