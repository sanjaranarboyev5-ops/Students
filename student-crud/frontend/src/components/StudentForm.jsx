import React, { useEffect, useState } from 'react';

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  age: '',
  email: '',
  phone: '',
  group: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function StudentForm({
  initialData = null,
  onSubmit,
  onCancel = null,
  isSubmitting = false,
  submitLabel = 'Add Student',
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        age: initialData.age !== undefined ? String(initialData.age) : '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        group: initialData.group || '',
      });
    } else {
      setFormData(EMPTY_FORM);
    }
    setErrors({});
  }, [initialData]);

  const validate = () => {
    const nextErrors = {};
    const parsedAge = Number(formData.age);

    if (!formData.firstName.trim() || formData.firstName.trim().length < 2) {
      nextErrors.firstName = 'Minimum 2 characters required.';
    }
    if (!formData.lastName.trim() || formData.lastName.trim().length < 2) {
      nextErrors.lastName = 'Minimum 2 characters required.';
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 15 || parsedAge > 100) {
      nextErrors.age = 'Enter a whole number (15-100).';
    }
    if (!formData.email.trim() || !EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!formData.phone.trim() || formData.phone.trim().length < 5) {
      nextErrors.phone = 'Enter a valid phone number.';
    }
    if (!formData.group.trim()) {
      nextErrors.group = 'Group is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      age: Number(formData.age),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      group: formData.group.trim(),
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && !initialData) {
      setFormData(EMPTY_FORM);
      setErrors({});
    }
  };

  const handleReset = () => {
    if (initialData) {
      setFormData({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        age: initialData.age !== undefined ? String(initialData.age) : '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        group: initialData.group || '',
      });
    } else {
      setFormData(EMPTY_FORM);
    }
    setErrors({});
  };

  return (
    <form className="student-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group">
          <label htmlFor={`${initialData ? 'edit' : 'add'}-firstName`}>
            First Name <span className="required">*</span>
          </label>
          <input
            id={`${initialData ? 'edit' : 'add'}-firstName`}
            name="firstName"
            type="text"
            placeholder="e.g. Alice"
            value={formData.firstName}
            onChange={handleChange}
            className={errors.firstName ? 'input-error' : ''}
            disabled={isSubmitting}
          />
          {errors.firstName && <span className="field-error">{errors.firstName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor={`${initialData ? 'edit' : 'add'}-lastName`}>
            Last Name <span className="required">*</span>
          </label>
          <input
            id={`${initialData ? 'edit' : 'add'}-lastName`}
            name="lastName"
            type="text"
            placeholder="e.g. Carter"
            value={formData.lastName}
            onChange={handleChange}
            className={errors.lastName ? 'input-error' : ''}
            disabled={isSubmitting}
          />
          {errors.lastName && <span className="field-error">{errors.lastName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor={`${initialData ? 'edit' : 'add'}-age`}>
            Age <span className="required">*</span>
          </label>
          <input
            id={`${initialData ? 'edit' : 'add'}-age`}
            name="age"
            type="number"
            min="15"
            max="100"
            placeholder="e.g. 20"
            value={formData.age}
            onChange={handleChange}
            className={errors.age ? 'input-error' : ''}
            disabled={isSubmitting}
          />
          {errors.age && <span className="field-error">{errors.age}</span>}
        </div>

        <div className="form-group">
          <label htmlFor={`${initialData ? 'edit' : 'add'}-group`}>
            Group <span className="required">*</span>
          </label>
          <input
            id={`${initialData ? 'edit' : 'add'}-group`}
            name="group"
            type="text"
            placeholder="e.g. CS-101"
            value={formData.group}
            onChange={handleChange}
            className={errors.group ? 'input-error' : ''}
            disabled={isSubmitting}
          />
          {errors.group && <span className="field-error">{errors.group}</span>}
        </div>

        <div className="form-group form-group-full">
          <label htmlFor={`${initialData ? 'edit' : 'add'}-email`}>
            Email <span className="required">*</span>
          </label>
          <input
            id={`${initialData ? 'edit' : 'add'}-email`}
            name="email"
            type="email"
            placeholder="e.g. alice.carter@university.edu"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? 'input-error' : ''}
            disabled={isSubmitting}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-group form-group-full">
          <label htmlFor={`${initialData ? 'edit' : 'add'}-phone`}>
            Phone <span className="required">*</span>
          </label>
          <input
            id={`${initialData ? 'edit' : 'add'}-phone`}
            name="phone"
            type="tel"
            placeholder="e.g. +1 (555) 123-4567"
            value={formData.phone}
            onChange={handleChange}
            className={errors.phone ? 'input-error' : ''}
            disabled={isSubmitting}
          />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>
      </div>

      <div className="form-actions">
        {onCancel ? (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            Clear
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default StudentForm;
