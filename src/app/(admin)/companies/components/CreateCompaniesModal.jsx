import { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { useAuthContext } from '@/context/useAuthContext';
import IconifyIcon from '@/components/wrappers/IconifyIcon';

const CreateCompaniesModal = ({ 
  show, 
  handleClose, 
  refreshCompanies,
  editMode = false,
  companyToEdit = null
}) => {
  const { user } = useAuthContext();
  // const [formData, setFormData] = useState({
  //   name: ''
  // });
  const [formData, setFormData] = useState({
    company_name: "",
    company_logo: null,
    company_phone: "",
    company_address: "",
    company_color: "",
    company_email: "",
    company_account_name: "",
    company_account_number: "",
    company_bank: "",
    tax: ""
});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (editMode && companyToEdit) {
      setFormData({
        company_name: companyToEdit.company_name || "",
        company_logo: null,
        company_phone: companyToEdit.company_phone || "",
        company_address: companyToEdit.company_address || "",
        company_color: companyToEdit.company_color || "",
        company_email: companyToEdit.company_email || "",
        company_account_name: companyToEdit.company_account_name || "",
        company_account_number: companyToEdit.company_account_number || "",
        company_bank: companyToEdit.company_bank || "",
        tax: companyToEdit.tax || ""
      });
    } else {
      setFormData({
        company_name: "",
        company_logo: null,
        company_phone: "",
        company_address: "",
        company_color: "",
        company_email: "",
        company_account_name: "",
        company_account_number: "",
        company_bank: "",
        tax: ""
      });
    }
    setErrors({});
    setSuccess(false);
  }, [show, editMode, companyToEdit]);


  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setFormData(prev => ({
  //     ...prev,
  //     [name]: value
  //   }));
  // };

const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
        ...prev,
        [name]: value
    }));

    setErrors(prev => ({
        ...prev,
        [name]: undefined
    }));
};

// const handleSubmit = async (e) => {
//   e.preventDefault();
//   setLoading(true);
//   setError(null);
//   setSuccess(false);

//   try {
//     const form = new FormData();

//     Object.keys(formData).forEach(key => {
//       if (formData[key] !== null) {
//         form.append(key, formData[key]);
//       }
//     });

//     const url = editMode
//       ? `${import.meta.env.VITE_BACKEND_URL}/api/company/update/${companyToEdit.id}`
//       : `${import.meta.env.VITE_BACKEND_URL}/api/company/create`;

//     await axios.post(url, form, {
//       headers: {
//         Authorization: `Bearer ${user.token}`,
//         "Content-Type": "multipart/form-data"
//       }
//     });

//     setSuccess(true);
//   } catch (err) {
//     setError("Failed to save company");
//   } finally {
//     setLoading(false);
//   }
// };

const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setErrors({});
    setSuccess(false);

    try {
        const form = new FormData();

        Object.keys(formData).forEach(key => {
            if (formData[key] !== null) {
                form.append(key, formData[key]);
            }
        });

        const url = editMode
            ? `${import.meta.env.VITE_BACKEND_URL}/api/company/update/${companyToEdit.id}`
            : `${import.meta.env.VITE_BACKEND_URL}/api/company/create`;

        await axios.post(url, form, {
            headers: {
                Authorization: `Bearer ${user.token}`,
                "Content-Type": "multipart/form-data"
            }
        });

        setSuccess(true);

        if (refreshCompanies) {
            refreshCompanies();
        }

    } catch (err) {
      if (err.response?.status === 422) {
          setErrors(err.response.data.errors || {});
      } else if (err.response?.data?.message) {
          setErrors({
              general: err.response.data.message
          });
      } else {
          setErrors({
              general: 'Something went wrong. Please try again.'
          });
      }
  } finally {
        setLoading(false);
    }
};


  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
  <Modal.Header closeButton>
    <Modal.Title>
      {editMode ? 'Edit Company' : 'Create New Company'}
    </Modal.Title>
  </Modal.Header>

  <Form onSubmit={handleSubmit}>
    <Modal.Body>

      {/* ERROR MESSAGE */}
      {errors.general && (
          <Alert variant="danger" dismissible>
              {errors.general}
          </Alert>
      )}

      {/* SUCCESS MESSAGE */}
      {success && (
        <Alert variant="success">
          {editMode ? 'Company updated successfully!' : 'Company created successfully!'}
        </Alert>
      )}

      {/* COMPANY NAME */}
      <Form.Group className="mb-3">
        <Form.Label>Company Name *</Form.Label>
        <Form.Control
            type="text"
            name="company_name"
            value={formData.company_name}
            onChange={handleChange}
            isInvalid={!!errors.company_name}
            required
        />

        <Form.Control.Feedback type="invalid">
            {errors.company_name?.[0]}
        </Form.Control.Feedback>
      </Form.Group>

      {/* COMPANY LOGO */}
      <Form.Group className="mb-3">
        <Form.Label>Company Logo *</Form.Label>
        <Form.Control
            type="file"
            name="company_logo"
            accept="image/jpeg,image/png,image/jpg"
            onChange={(e) => {
                setFormData(prev => ({
                    ...prev,
                    company_logo: e.target.files[0]
                }));

                setErrors(prev => ({
                    ...prev,
                    company_logo: undefined
                }));
            }}
            isInvalid={!!errors.company_logo}
        />

        <Form.Control.Feedback type="invalid">
            {errors.company_logo?.[0]}
        </Form.Control.Feedback>
        {editMode && formData.company_logo && (
          <div className="mt-2">
            <img
              src={`${import.meta.env.VITE_BACKEND_URL}/storage/logo/${formData.company_logo}`}
              alt="Logo Preview"
              style={{ width: "120px", borderRadius: "6px" }}
            />
          </div>
        )}
      </Form.Group>

      {/* COMPANY PHONE */}
      <Form.Group className="mb-3">
        <Form.Label>Phone Number *</Form.Label>
        <Form.Control
          type="text"
          name="company_phone"
          value={formData.company_phone}
          onChange={handleChange}
          isInvalid={!!errors.company_phone}
          required
      />

      <Form.Control.Feedback type="invalid">
          {errors.company_phone?.[0]}
      </Form.Control.Feedback>
      </Form.Group>

      {/* COMPANY ADDRESS */}
      <Form.Group className="mb-3">
        <Form.Label>Address *</Form.Label>
        <Form.Control
          type="text"
          name="company_address"
          value={formData.company_address}
          onChange={handleChange}
          isInvalid={!!errors.company_address}
          required
      />

      <Form.Control.Feedback type="invalid">
          {errors.company_address?.[0]}
      </Form.Control.Feedback>
      </Form.Group>

      {/* COMPANY COLOR (HEX) */}
      <Form.Group className="mb-3">
        <Form.Label>Brand Color (Hex) *</Form.Label>
        <Form.Control
            type="text"
            name="company_color"
            value={formData.company_color}
            onChange={handleChange}
            isInvalid={!!errors.company_color}
            required
        />

        <Form.Control.Feedback type="invalid">
            {errors.company_color?.[0]}
        </Form.Control.Feedback>
        <div
          style={{
            width: "60px",
            height: "25px",
            backgroundColor: formData.company_color,
            border: "1px solid #ccc",
            marginTop: "5px",
            borderRadius: "4px",
          }}
        ></div>
      </Form.Group>

      {/* COMPANY EMAIL */}
      <Form.Group className="mb-3">
        <Form.Label>Email *</Form.Label>
        <Form.Control
          type="email"
          name="company_email"
          value={formData.company_email}
          onChange={handleChange}
          isInvalid={!!errors.company_email}
          required
      />

      <Form.Control.Feedback type="invalid">
          {errors.company_email?.[0]}
      </Form.Control.Feedback>
      </Form.Group>

      {/* COMPANY ACCOUNT NAME */}
      <Form.Group className="mb-3">
        <Form.Label>Account Name *</Form.Label>
        <Form.Control
          type="text"
          name="company_account_name"
          value={formData.company_account_name}
          onChange={handleChange}
          isInvalid={!!errors.company_account_name}
          required
      />

      <Form.Control.Feedback type="invalid">
          {errors.company_account_name?.[0]}
      </Form.Control.Feedback>
      </Form.Group>

      {/* COMPANY ACCOUNT NUMBER */}
      <Form.Group className="mb-3">
        <Form.Label>Account Number *</Form.Label>
        <Form.Control
            type="number"
            name="company_account_number"
            value={formData.company_account_number}
            onChange={handleChange}
            isInvalid={!!errors.company_account_number}
            required
        />

      <Form.Control.Feedback type="invalid">
          {errors.company_account_number?.[0]}
      </Form.Control.Feedback>
      </Form.Group>

      {/* COMPANY BANK */}
      <Form.Group className="mb-3">
        <Form.Label>Bank *</Form.Label>
        <Form.Control
            type="text"
            name="company_bank"
            value={formData.company_bank}
            onChange={handleChange}
            isInvalid={!!errors.company_bank}
            required
        />

      <Form.Control.Feedback type="invalid">
          {errors.company_bank?.[0]}
      </Form.Control.Feedback>
      </Form.Group>

      {/* TAX (OPTIONAL) */}
      <Form.Group className="mb-3">
        <Form.Label>Tax (%)</Form.Label>
        <Form.Control
            type="number"
            step="0.01"
            name="tax"
            value={formData.tax}
            onChange={handleChange}
            placeholder="Optional"
            isInvalid={!!errors.tax}
            required
        />

      <Form.Control.Feedback type="invalid">
          {errors.tax?.[0]}
      </Form.Control.Feedback>
      </Form.Group>

    </Modal.Body>

    <Modal.Footer>
      <Button variant="secondary" onClick={handleClose}>
        Cancel
      </Button>

      <Button variant="primary" type="submit" disabled={loading}>
        {loading ? (
          <>
            <IconifyIcon icon="eos-icons:loading" className="me-1" />
            {editMode ? 'Updating...' : 'Creating...'}
          </>
        ) : (
          <>
            <IconifyIcon icon={editMode ? "bx:save" : "bi:plus"} className="me-1" />
            {editMode ? 'Save Changes' : 'Create Company'}
          </>
        )}
      </Button>
    </Modal.Footer>
  </Form>
</Modal>

  );
};

export default CreateCompaniesModal;