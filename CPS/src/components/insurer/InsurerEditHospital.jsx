import React, { useState } from "react";
import axios from "axios";
import {
  Box,
  Button,
  IconButton,
  TextField,
  Typography,
  Paper,
  FormControlLabel,
  Checkbox,
  Divider,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { API_ENDPOINT, endpoints } from "../../../api/API";

const defaultHospital = {
  name: "",
  email: "",
  password: "",
  address: {
    street: "",
    city: "",
    state: "",
    pincode: "",
  },
  contact_info: {
    email: "",
    phone: "",
  },
  bankDetails: {
    bankName: "",
    accountNumber: "",
    ifscCode: "",
  },
};

// --- Validation helpers ---
const validateEmail = (email) => email.endsWith("@suninsurance.htl");
const validatePassword = (password) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/.test(
    password
  );
const validatePincode = (pincode) => /^\d{6}$/.test(pincode);
const validatePhone = (phone) => /^\d{10}$/.test(phone);

const InsurerEditHospital = ({ hospital, onDone }) => {
  const isEdit = Boolean(hospital && hospital._id);
  const [form, setForm] = useState({
    ...defaultHospital,
    ...hospital,
    address: { ...defaultHospital.address, ...(hospital?.address || {}) },
    contact_info: {
      ...defaultHospital.contact_info,
      ...(hospital?.contact_info || {}),
    },
    bankDetails: {
      ...defaultHospital.bankDetails,
      ...(hospital?.bankDetails || {}),
    },
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // --- Field Handlers ---
  const handleField = (field, value, parentField = null) => {
    setForm((prevForm) => {
      if (parentField) {
        return {
          ...prevForm,
          [parentField]: {
            ...prevForm[parentField],
            [field]: value,
          },
        };
      }
      return { ...prevForm, [field]: value };
    });
    setErrors((prev) =>
      parentField
        ? { ...prev, [`${parentField}.${field}`]: undefined }
        : { ...prev, [field]: undefined }
    );
  };

  // --- Validation ---
  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Hospital name is required.";
    if (!validateEmail(form.email))
      newErrors.email = "Email must end with @suninsurance.htl";
    if (!validatePassword(form.password))
      newErrors.password =
        "Password must be at least 8 chars, include upper, lower, number, and special character.";
    if (!form.address.street.trim())
      newErrors["address.street"] = "Street is required.";
    if (!form.address.city.trim())
      newErrors["address.city"] = "City is required.";
    if (!form.address.state.trim())
      newErrors["address.state"] = "State is required.";
    if (!validatePincode(form.address.pincode))
      newErrors["address.pincode"] = "Pincode must be 6 digits.";
    // if (!validateEmail(form.contact_info.email))
    //   newErrors["contact_info.email"] =
    //     "Contact email must end with @suninsurance.htl";
    if (!validatePhone(form.contact_info.phone))
      newErrors["contact_info.phone"] = "Contact phone must be 10 digits.";
    if (!form.bankDetails.bankName.trim())
      newErrors["bankDetails.bankName"] = "Bank name is required.";
    if (!form.bankDetails.accountNumber.trim())
      newErrors["bankDetails.accountNumber"] = "Account number is required.";
    if (!form.bankDetails.ifscCode.trim())
      newErrors["bankDetails.ifscCode"] = "IFSC code is required.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- Submit Handler ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    try {
      if (isEdit) {
        await axios.put(
          `${API_ENDPOINT}/${endpoints.InusrerManageUsers}/hospital/${form._id}`,
          form
        );
      } else {
        await axios.post(
          `${API_ENDPOINT}/${endpoints.InusrerManageUsers}/hospital`,
          form
        );
      }
      onDone();
    } catch (err) {
      alert("Error saving hospital. Please check your inputs and try again.");
    }
    setSaving(false);
  };

  return (
    <Paper sx={{ maxWidth: 600, mx: "auto", mt: 4, p: 3 }}>
      <Box display="flex" alignItems="center" mb={2}>
        <IconButton onClick={onDone}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h6" ml={1}>
          {isEdit ? "Edit Hospital" : "Add Hospital"}
        </Typography>
      </Box>
      <form onSubmit={handleSubmit}>
        {/* Basic Hospital Information */}
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Basic Information
        </Typography>
        <TextField
          label="Hospital Name"
          value={form.name}
          onChange={(e) => handleField("name", e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!errors.name}
          helperText={errors.name}
        />
        <TextField
          label="Hospital Email"
          value={form.email}
          onChange={(e) => handleField("email", e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!errors.email}
          helperText={errors.email}
        />
        <TextField
          label="Password"
          type="password"
          value={form.password}
          onChange={(e) => handleField("password", e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!errors.password}
          helperText={errors.password}
        />
        <Divider sx={{ my: 3 }} />
        {/* Address Information */}
        <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
          Address
        </Typography>
        <TextField
          label="Street"
          value={form.address.street}
          onChange={(e) => handleField("street", e.target.value, "address")}
          fullWidth
          margin="normal"
          required
          error={!!errors["address.street"]}
          helperText={errors["address.street"]}
        />
        <TextField
          label="City"
          value={form.address.city}
          onChange={(e) => handleField("city", e.target.value, "address")}
          fullWidth
          margin="normal"
          required
          error={!!errors["address.city"]}
          helperText={errors["address.city"]}
        />
        <TextField
          label="State"
          value={form.address.state}
          onChange={(e) => handleField("state", e.target.value, "address")}
          fullWidth
          margin="normal"
          required
          error={!!errors["address.state"]}
          helperText={errors["address.state"]}
        />
        <TextField
          label="Pincode"
          value={form.address.pincode}
          onChange={(e) => handleField("pincode", e.target.value, "address")}
          fullWidth
          margin="normal"
          required
          inputProps={{ maxLength: 6 }}
          error={!!errors["address.pincode"]}
          helperText={errors["address.pincode"]}
        />

        <Divider sx={{ my: 3 }} />

        {/* Contact Information */}
        <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
          Contact Information
        </Typography>
        <TextField
          label="Contact Email"
          value={form.contact_info.email}
          onChange={(e) => handleField("email", e.target.value, "contact_info")}
          fullWidth
          margin="normal"
          required
          error={!!errors["contact_info.email"]}
          helperText={errors["contact_info.email"]}
        />
        <TextField
          label="Contact Phone"
          value={form.contact_info.phone}
          onChange={(e) => handleField("phone", e.target.value, "contact_info")}
          fullWidth
          margin="normal"
          required
          inputProps={{ maxLength: 10 }}
          error={!!errors["contact_info.phone"]}
          helperText={errors["contact_info.phone"]}
        />

        <Divider sx={{ my: 3 }} />

        {/* Bank Details */}
        <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
          Bank Details
        </Typography>
        <TextField
          label="Bank Name"
          value={form.bankDetails.bankName}
          onChange={(e) =>
            handleField("bankName", e.target.value, "bankDetails")
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["bankDetails.bankName"]}
          helperText={errors["bankDetails.bankName"]}
        />
        <TextField
          label="Account Number"
          value={form.bankDetails.accountNumber}
          onChange={(e) =>
            handleField("accountNumber", e.target.value, "bankDetails")
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["bankDetails.accountNumber"]}
          helperText={errors["bankDetails.accountNumber"]}
        />
        <TextField
          label="IFSC Code"
          value={form.bankDetails.ifscCode}
          onChange={(e) =>
            handleField("ifscCode", e.target.value, "bankDetails")
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["bankDetails.ifscCode"]}
          helperText={errors["bankDetails.ifscCode"]}
        />

        {/* Submit Button */}
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={saving}
          fullWidth
          sx={{ mt: 3 }}
        >
          {isEdit ? "Update Hospital" : "Create Hospital"}
        </Button>
      </form>
    </Paper>
  );
};

export default InsurerEditHospital;
