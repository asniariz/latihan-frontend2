import React, { useState } from 'react';
import api from '../api/api';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Card, Container, Alert } from 'react-bootstrap';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  // Handler input umum
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Handler submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validasi sederhana
    if (!form.name || !form.email || !form.password) {
      setError('Semua field wajib diisi.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    const emailValid = /\S+@\S+\.\S+/.test(form.email);
    if (!emailValid) {
      setError('Format email tidak valid.');
      return;
    }

    try {
      setSaving(true);

      // Kirim data ke backend (ubah "name" jadi "fullName" kalau backend kamu butuh)
      const payload = {
        name: form.name, // atau fullName: form.name
        email: form.email,
        password: form.password,
      };

      await api.post('/auth/register', payload);
      alert('Registrasi berhasil! Silakan login.');
      navigate('/login');
    } catch (err) {
      console.error('REGISTER ERROR →', err?.response?.status, err?.response?.data);

      const serverMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (typeof err?.response?.data === 'string' ? err.response.data : '') ||
        err.message ||
        'Registrasi gagal';

      setError(serverMsg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Card style={{ width: 420 }} className="p-4 shadow-sm">
        <h4 className="text-center mb-3">Register</h4>
        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          {/* Nama Lengkap */}
          <Form.Group className="mb-3">
            <Form.Control
              name="name"
              placeholder="Nama Lengkap"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
            />
          </Form.Group>

          {/* Email */}
          <Form.Group className="mb-3">
            <Form.Control
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </Form.Group>

          {/* Password */}
          <Form.Group className="mb-3">
            <Form.Control
              name="password"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
          </Form.Group>

          <Button type="submit" className="w-100" disabled={saving}>
            {saving ? 'Mendaftar...' : 'Register'}
          </Button>

          <div className="text-center mt-3">
            Sudah punya akun? <Link to="/login">Login</Link>
          </div>
        </Form>
      </Card>
    </Container>
  );
}

export default Register;