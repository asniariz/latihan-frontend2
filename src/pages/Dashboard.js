import React, { useEffect, useState, useMemo } from 'react';
import { Table, Button, Modal, Form, Container, Alert } from 'react-bootstrap';
import api from '../api/api';
import Topbar from '../components/Navbar';

function Dashboard() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const normalizedId = (item) => item.id || item._id;

  const fetchData = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.get('/items');
      setItems(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal memuat data. Pastikan backend berjalan dan token valid.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!form.title?.trim()) {
      setError('Judul wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editId) {
        await api.put(`/items/${editId}`, form);
      } else {
        await api.post('/items', form);
      }
      setForm({ title: '', description: '' });
      setEditId(null);
      setShow(false);
      fetchData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menyimpan data');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus item ini?')) return;
    setError('');
    try {
      await api.delete(`/items/${id}`);
      fetchData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Gagal menghapus data');
    }
  };

  const handleEdit = (item) => {
    setForm({ title: item.title || '', description: item.description || '' });
    setEditId(normalizedId(item));
    setShow(true);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const tableBody = useMemo(() => (
    items.map((item, i) => {
      const id = normalizedId(item);
      return (
        <tr key={id}>
          <td>{i + 1}</td>
          <td>{item.title}</td>
          <td>{item.description}</td>
          <td className="text-nowrap">
            <Button
              size="sm"
              variant="warning"
              className="me-2"
              onClick={() => handleEdit(item)}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => handleDelete(id)}
            >
              Hapus
            </Button>
          </td>
        </tr>
      );
    })
  ), [items]);

  return (
    <>
      <Topbar />
      <Container className="py-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="m-0">Dashboard</h3>
          <Button onClick={() => { setShow(true); setForm({ title: '', description: '' }); setEditId(null); }}>
            Tambah Data
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>#</th>
              <th>Judul</th>
              <th>Deskripsi</th>
              <th style={{ width: 160 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="text-center">Memuat...</td></tr>
            ) : (items.length ? tableBody : (
              <tr><td colSpan={4} className="text-center">Belum ada data</td></tr>
            ))}
          </tbody>
        </Table>

        <Modal show={show} onHide={() => setShow(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title>{editId ? 'Edit Data' : 'Tambah Data'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Judul</Form.Label>
                <Form.Control
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Masukkan judul"
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Deskripsi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Opsional"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShow(false)}>Batal</Button>
            <Button variant="primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
}

export default Dashboard;