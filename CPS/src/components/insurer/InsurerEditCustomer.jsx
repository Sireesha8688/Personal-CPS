import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  TextField,
  Typography,
  Paper,
  Divider,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { API_ENDPOINT, endpoints } from "../../../api/API";

const defaultCustomer = {
  name: "",
  email: "",
  password: "",
  aadharCardNumber: "",
  date_of_birth: "",
  gender: "",
  blood_group: "",
  mobile_number: "",
  address: {
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "",
  },
  bank_account_details: {
    bankName: "",
    accountNumber: "",
    ifscCode: "",
  },
  policies: [],
};

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Only check for @suninsurance.user at the end
function validateEmail(email) {
  return email.endsWith("@suninsurance.user");
}

function validatePassword(password) {
  // At least 8 chars, 1 upper, 1 lower, 1 number, 1 special char
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/.test(
    password
  );
}

function validateAadhar(aadhar) {
  return /^\d{12}$/.test(aadhar);
}

function validateMobile(mobile) {
  return /^\d{10}$/.test(mobile);
}

function validatePincode(pincode) {
  return /^\d{6}$/.test(pincode);
}

function validateBloodGroup(bg) {
  return bloodGroups.includes(bg.trim().toUpperCase());
}

function isPastDate(date) {
  return new Date(date) < new Date();
}

const InsurerEditCustomer = ({ customer, onDone }) => {
  const isEdit = Boolean(customer && customer._id);
  const [form, setForm] = useState({
    ...defaultCustomer,
    ...customer,
    address: { ...defaultCustomer.address, ...(customer?.address || {}) },
    bank_account_details: {
      ...defaultCustomer.bank_account_details,
      ...(customer?.bank_account_details || {}),
    },
  });
  const [policies, setPolicies] = useState([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    axios
      .get(`${API_ENDPOINT}/${endpoints.AdminMicroservice}/getAllPolicies`)
      .then((res) => setPolicies(res.data))
      .catch((err) => {});
  }, []);

  const handleFieldChange = (field, value) => {
    setForm((prevForm) => ({ ...prevForm, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleNestedFieldChange = (parentField, childField, value) => {
    setForm((prevForm) => ({
      ...prevForm,
      [parentField]: {
        ...prevForm[parentField],
        [childField]: value,
      },
    }));
    setErrors((prev) => ({
      ...prev,
      [`${parentField}.${childField}`]: undefined,
    }));
  };

  const handlePolicyChange = (idx, policyId, expiry_date) => {
    setForm((f) => {
      const updated = [...f.policies];
      if (!updated[idx]) updated[idx] = {};
      if (policyId !== undefined) updated[idx].policyId = policyId;
      if (expiry_date !== undefined) updated[idx].expiry_date = expiry_date;
      if (!updated[idx].bought_date) {
        updated[idx].bought_date = new Date().toISOString();
      }
      return { ...f, policies: updated };
    });
    setErrors((prev) => ({ ...prev, [`policies.${idx}`]: undefined }));
  };

  const handleAddPolicy = () => {
    if (form.policies.length < 3)
      setForm((f) => ({
        ...f,
        policies: [
          ...f.policies,
          {
            policyId: "",
            bought_date: new Date().toISOString(),
            expiry_date: "",
          },
        ],
      }));
  };

  const handleRemovePolicy = (idx) => {
    setForm((f) => ({
      ...f,
      policies: f.policies.filter((_, i) => i !== idx),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim() || !/^[A-Za-z ]+$/.test(form.name.trim())) {
      newErrors.name =
        "Name is required and should contain only letters and spaces.";
    }
    if (!validateEmail(form.email)) {
      newErrors.email = "Email must end with @suninsurance.user";
    }
    if (!validatePassword(form.password)) {
      newErrors.password =
        "Password must be at least 8 chars, include upper, lower, number, and special character.";
    }
    if (!validateAadhar(form.aadharCardNumber)) {
      newErrors.aadharCardNumber = "Aadhar number must be 12 digits.";
    }
    if (!form.date_of_birth || !isPastDate(form.date_of_birth)) {
      newErrors.date_of_birth = "Date of birth must be a past date.";
    }
    if (!form.gender) {
      newErrors.gender = "Gender is required.";
    }
    if (!validateBloodGroup(form.blood_group)) {
      newErrors.blood_group =
        "Blood group must be one of: " + bloodGroups.join(", ");
    }
    if (!validateMobile(form.mobile_number)) {
      newErrors.mobile_number = "Mobile number must be 10 digits.";
    }
    if (!form.address.street.trim()) {
      newErrors["address.street"] = "Street is required.";
    }
    if (!form.address.city.trim()) {
      newErrors["address.city"] = "City is required.";
    }
    if (!form.address.state.trim()) {
      newErrors["address.state"] = "State is required.";
    }
    if (!validatePincode(form.address.pincode)) {
      newErrors["address.pincode"] = "Pincode must be 6 digits.";
    }
    if (!form.address.country.trim()) {
      newErrors["address.country"] = "Country is required.";
    }
    if (!form.bank_account_details.bankName.trim()) {
      newErrors["bank_account_details.bankName"] = "Bank name is required.";
    }
    if (!form.bank_account_details.accountNumber.trim()) {
      newErrors["bank_account_details.accountNumber"] =
        "Account number is required.";
    }
    if (!form.bank_account_details.ifscCode.trim()) {
      newErrors["bank_account_details.ifscCode"] = "IFSC code is required.";
    }
    // Policies: only require policyId and expiry_date, no date validation
    form.policies.forEach((policy, idx) => {
      if (!policy.policyId) {
        newErrors[`policies.${idx}`] = "Policy is required.";
      }
      if (!policy.expiry_date) {
        newErrors[`policies.${idx}`] = "Expiry date is required.";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      const cleanedForm = {
        ...form,
        policies: form.policies.filter((p) => p.policyId && p.expiry_date),
      };
      if (isEdit) {
        await axios.put(
          `${API_ENDPOINT}/${endpoints.InusrerManageUsers}/customer/${form._id}`,
          cleanedForm
        );
      } else {
        await axios.post(
          `${API_ENDPOINT}/${endpoints.InusrerManageUsers}/customers`,
          cleanedForm
        );
      }
      onDone();
    } catch (err) {
      alert("Error saving customer. Please check your inputs.");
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
          {isEdit ? "Edit Customer" : "Add Customer"}
        </Typography>
      </Box>
      <form onSubmit={handleSubmit} autoComplete="off">
        <TextField
          label="Name"
          value={form.name}
          onChange={(e) => handleFieldChange("name", e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!errors.name}
          helperText={errors.name}
        />
        <TextField
          label="Email"
          value={form.email}
          onChange={(e) => handleFieldChange("email", e.target.value)}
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
          onChange={(e) => handleFieldChange("password", e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!errors.password}
          helperText={errors.password}
        />
        <TextField
          label="Aadhar Card Number"
          value={form.aadharCardNumber}
          onChange={(e) =>
            handleFieldChange("aadharCardNumber", e.target.value)
          }
          fullWidth
          margin="normal"
          required
          inputProps={{ maxLength: 12 }}
          error={!!errors.aadharCardNumber}
          helperText={errors.aadharCardNumber}
        />
        <Divider sx={{ my: 3 }} />
        <Typography variant="subtitle1" gutterBottom>
          Personal Information
        </Typography>
        <TextField
          label="Date of Birth"
          type="date"
          value={form.date_of_birth}
          onChange={(e) => handleFieldChange("date_of_birth", e.target.value)}
          fullWidth
          margin="normal"
          InputLabelProps={{ shrink: true }}
          required
          error={!!errors.date_of_birth}
          helperText={errors.date_of_birth}
        />
        <TextField
          select
          label="Gender"
          value={form.gender}
          onChange={(e) => handleFieldChange("gender", e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!errors.gender}
          helperText={errors.gender}
        >
          <MenuItem value="Male">Male</MenuItem>
          <MenuItem value="Female">Female</MenuItem>
          <MenuItem value="Other">Other</MenuItem>
        </TextField>
        <TextField
          select
          label="Blood Group"
          value={form.blood_group}
          onChange={(e) => handleFieldChange("blood_group", e.target.value)}
          fullWidth
          margin="normal"
          required
          error={!!errors.blood_group}
          helperText={errors.blood_group}
        >
          {bloodGroups.map((bg) => (
            <MenuItem key={bg} value={bg}>
              {bg}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Mobile Number"
          value={form.mobile_number}
          onChange={(e) => handleFieldChange("mobile_number", e.target.value)}
          fullWidth
          margin="normal"
          inputProps={{ maxLength: 10 }}
          required
          error={!!errors.mobile_number}
          helperText={errors.mobile_number}
        />
        <Divider sx={{ my: 3 }} />
        <Typography variant="subtitle1" gutterBottom>
          Address
        </Typography>
        <TextField
          label="Street"
          value={form.address.street}
          onChange={(e) =>
            handleNestedFieldChange("address", "street", e.target.value)
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["address.street"]}
          helperText={errors["address.street"]}
        />
        <TextField
          label="City"
          value={form.address.city}
          onChange={(e) =>
            handleNestedFieldChange("address", "city", e.target.value)
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["address.city"]}
          helperText={errors["address.city"]}
        />
        <TextField
          label="State"
          value={form.address.state}
          onChange={(e) =>
            handleNestedFieldChange("address", "state", e.target.value)
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["address.state"]}
          helperText={errors["address.state"]}
        />
        <TextField
          label="Pincode"
          value={form.address.pincode}
          onChange={(e) =>
            handleNestedFieldChange("address", "pincode", e.target.value)
          }
          fullWidth
          margin="normal"
          inputProps={{ maxLength: 6 }}
          required
          error={!!errors["address.pincode"]}
          helperText={errors["address.pincode"]}
        />
        <TextField
          label="Country"
          value={form.address.country}
          onChange={(e) =>
            handleNestedFieldChange("address", "country", e.target.value)
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["address.country"]}
          helperText={errors["address.country"]}
        />
        <Divider sx={{ my: 3 }} />
        <Typography variant="subtitle1" gutterBottom>
          Bank Account Details
        </Typography>
        <TextField
          label="Bank Name"
          value={form.bank_account_details.bankName}
          onChange={(e) =>
            handleNestedFieldChange(
              "bank_account_details",
              "bankName",
              e.target.value
            )
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["bank_account_details.bankName"]}
          helperText={errors["bank_account_details.bankName"]}
        />
        <TextField
          label="Account Number"
          value={form.bank_account_details.accountNumber}
          onChange={(e) =>
            handleNestedFieldChange(
              "bank_account_details",
              "accountNumber",
              e.target.value
            )
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["bank_account_details.accountNumber"]}
          helperText={errors["bank_account_details.accountNumber"]}
        />
        <TextField
          label="IFSC Code"
          value={form.bank_account_details.ifscCode}
          onChange={(e) =>
            handleNestedFieldChange(
              "bank_account_details",
              "ifscCode",
              e.target.value
            )
          }
          fullWidth
          margin="normal"
          required
          error={!!errors["bank_account_details.ifscCode"]}
          helperText={errors["bank_account_details.ifscCode"]}
        />
        <Divider sx={{ my: 3 }} />
        <Box mt={2} mb={1}>
          <Typography variant="subtitle1">Policies</Typography>
          {form.policies.map((policy, idx) => (
            <Box key={idx} display="flex" alignItems="center" gap={1} mb={1}>
              <TextField
                select
                label="Policy"
                value={policy.policyId || ""}
                onChange={(e) =>
                  handlePolicyChange(idx, e.target.value, policy.expiry_date)
                }
                sx={{ minWidth: 180 }}
                required
                error={!!errors[`policies.${idx}`]}
                helperText={errors[`policies.${idx}`]}
              >
                {policies.map((p) => (
                  <MenuItem key={p._id} value={p._id}>
                    {p.name || `Policy #${p._id}`}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Expiry Date"
                type="date"
                value={policy.expiry_date || ""}
                onChange={(e) =>
                  handlePolicyChange(idx, policy.policyId, e.target.value)
                }
                InputLabelProps={{ shrink: true }}
                required
                error={!!errors[`policies.${idx}`]}
              />
              <IconButton
                onClick={() => handleRemovePolicy(idx)}
                color="error"
                size="small"
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          ))}
          {form.policies.length < 3 && (
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={handleAddPolicy}
              sx={{ mt: 1 }}
            >
              Add Policy
            </Button>
          )}
        </Box>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={saving}
          fullWidth
          sx={{ mt: 3 }}
        >
          {isEdit ? "Update Customer" : "Create Customer"}
        </Button>
      </form>
    </Paper>
  );
};

export default InsurerEditCustomer;
