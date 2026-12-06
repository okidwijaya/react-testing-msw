import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  TextField,
  Typography,
} from "@mui/material";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";

import {
  DataGrid,
  type GridFilterModel,
  type GridPaginationModel,
  type GridRowSelectionModel,
  type GridSortModel,
} from "@mui/x-data-grid";

import { userServices as userService } from "../services/userServices";
import type { User } from "../types/user";
import { getUserColumns } from "./UserColumns";

export default function DataGridUser() {
  const [rows, setRows] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowCount, setRowCount] = useState(0);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
  });

  const [rowSelectionModel, setRowSelectionModel] =
    useState<GridRowSelectionModel>({
      type: "include",
      ids: new Set(),
    });

  const [bulkLoading, setBulkLoading] = useState(false);

  const selectedIds = Array.from(rowSelectionModel.ids).filter(
    (id): id is number => typeof id === "number",
  );

  const handleView = useCallback((user: User) => {
    setSelectedUser(user);
    setDetailDialogOpen(true);
  }, []);

  const handleCloseDetail = () => {
    setDetailDialogOpen(false);
    setSelectedUser(null);
  };

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
  });

  const [filterModel, setFilterModel] = useState<GridFilterModel>({
    items: [],
    quickFilterValues: [],
  });

  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  const handleToggleStatus = useCallback(async (user: User) => {
    const nextStatus = !user.isActive;

    try {
      setError(null);

      const updatedUser = await userService.updateUser(user.id, {
        isActive: nextStatus,
      });

      setRows((prev) =>
        prev.map((item) =>
          item.id === user.id
            ? { ...item, isActive: updatedUser.isActive }
            : item,
        ),
      );

      setSelectedUser((prev) =>
        prev?.id === user.id
          ? { ...prev, isActive: updatedUser.isActive }
          : prev,
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to update user status",
      );
    }
  }, []);

  const handleEdit = useCallback((user: User) => {
    setSelectedUser(user);
    setEditForm({
      fullName: user.fullName ?? "",
      username: user.username ?? "",
      email: user.email ?? "",
      phone: user.phone ?? "",
    });
    setEditDialogOpen(true);
  }, []);

  const handleCloseEdit = () => {
    if (saving) return;
    setEditDialogOpen(false);
    setSelectedUser(null);
  };

  const handleEditChange =
    (field: keyof typeof editForm) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setEditForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSaveEdit = async () => {
    if (!selectedUser || saving) return;

    try {
      setSaving(true);
      setError(null);

      const updatedUser = await userService.updateUser(selectedUser.id, {
        fullName: editForm.fullName.trim(),
        username: editForm.username.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
      });

      setRows((prev) =>
        prev.map((item) =>
          item.id === selectedUser.id ? { ...item, ...updatedUser } : item,
        ),
      );

      setEditDialogOpen(false);
      setSelectedUser(null);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to update user",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = useCallback((user: User) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  }, []);

  const handleBulkStatusChange = async (isActive: boolean) => {
    if (selectedIds.length === 0 || bulkLoading) return;

    try {
      setBulkLoading(true);
      setError(null);

      const results = await Promise.allSettled(
        selectedIds.map((id) => userService.updateUser(id, { isActive })),
      );

      const successfulIds = selectedIds.filter(
        (_, index) => results[index].status === "fulfilled",
      );

      const failedCount = results.length - successfulIds.length;

      setRows((prev) =>
        prev.map((user) =>
          successfulIds.includes(user.id) ? { ...user, isActive } : user,
        ),
      );

      setRowSelectionModel({
        type: "include",
        ids: new Set(),
      });

      if (failedCount > 0) {
        setError(
          `${successfulIds.length} users updated, ${failedCount} failed.`,
        );
      }
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0 || bulkLoading) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedIds.length} users?`,
    );

    if (!confirmed) return;

    try {
      setBulkLoading(true);
      setError(null);

      const results = await Promise.allSettled(
        selectedIds.map((id) => userService.deleteUser(id)),
      );

      const successfulIds = selectedIds.filter(
        (_, index) => results[index].status === "fulfilled",
      );

      const failedCount = results.length - successfulIds.length;

      setRows((prev) =>
        prev.filter((user) => !successfulIds.includes(user.id)),
      );

      setRowCount((prev) => Math.max(0, prev - successfulIds.length));

      setRowSelectionModel({
        type: "include",
        ids: new Set(),
      });

      if (failedCount > 0) {
        setError(
          `${successfulIds.length} users deleted, ${failedCount} failed.`,
        );
      }
    } finally {
      setBulkLoading(false);
    }
  };

  const handleCloseDelete = useCallback(() => {
    if (deleting) return;

    setDeleteDialogOpen(false);
    setSelectedUser(null);
  }, [deleting]);

  const handleConfirmDelete = async () => {
    if (!selectedUser || deleting) return;

    try {
      setDeleting(true);
      setError(null);

      await userService.deleteUser(selectedUser.id);

      setRows((prev) => prev.filter((item) => item.id !== selectedUser.id));

      setRowCount((prev) => Math.max(0, prev - 1));

      setDeleteDialogOpen(false);
      setSelectedUser(null);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to delete user",
      );
    } finally {
      setDeleting(false);
    }
  };

  const columns = useMemo(
    () =>
      getUserColumns({
        onView: handleView,
        onEdit: handleEdit,
        onDelete: handleDelete,
        onToggleStatus: handleToggleStatus,
      }),
    [handleView, handleEdit, handleDelete, handleToggleStatus],
  );

  useEffect(() => {
    const controller = new AbortController();

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await userService.getUsers(
          paginationModel.page + 1,
          paginationModel.pageSize,
        );

        if (controller.signal.aborted) return;

        setRows(result.data);
        setRowCount(result.meta.total);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setError(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      controller.abort();
    };
  }, [paginationModel]);

  const handleClearFilters = () => {
    setFilterModel({
      items: [],
      quickFilterValues: [],
    });

    setPaginationModel((prev) => ({
      ...prev,
      page: 0,
    }));
  };

  return (
    <>
      <Dialog
        open={editDialogOpen}
        onClose={handleCloseEdit}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit User</DialogTitle>

        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Full Name"
                value={editForm.fullName}
                onChange={handleEditChange("fullName")}
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Username"
                value={editForm.username}
                onChange={handleEditChange("username")}
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Phone"
                value={editForm.phone}
                onChange={handleEditChange("phone")}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Email"
                type="email"
                value={editForm.email}
                onChange={handleEditChange("email")}
                fullWidth
                required
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseEdit} disabled={saving} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleSaveEdit}
            variant="contained"
            disabled={
              saving ||
              !editForm.fullName.trim() ||
              !editForm.username.trim() ||
              !editForm.email.trim()
            }
            startIcon={
              saving ? <CircularProgress size={16} color="inherit" /> : null
            }
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={detailDialogOpen}
        onClose={handleCloseDetail}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>User Details</DialogTitle>

        <DialogContent dividers>
          {selectedUser && (
            <Box>
              {/* User Header */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  mb: 3,
                }}
              >
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    bgcolor: "primary.light",
                    color: "primary.contrastText",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    fontWeight: 600,
                  }}
                >
                  {selectedUser.fullName?.charAt(0).toUpperCase()}
                </Box>

                <Box>
                  <Typography sx={{ fontWeight: 600 }}>
                    {selectedUser.fullName}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    @{selectedUser.username}
                  </Typography>
                </Box>

                <Box sx={{ ml: "auto" }}>
                  <Chip
                    label={selectedUser.isActive ? "Active" : "Inactive"}
                    color={selectedUser.isActive ? "success" : "default"}
                    size="small"
                  />
                </Box>
              </Box>

              <Divider sx={{ mb: 3 }} />

              {/* User Information */}
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                Personal Information
              </Typography>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    User ID
                  </Typography>

                  <Typography>{selectedUser.id}</Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Full Name
                  </Typography>

                  <Typography>{selectedUser.fullName}</Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Username
                  </Typography>

                  <Typography>{selectedUser.username}</Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Email
                  </Typography>

                  <Typography sx={{ overflowWrap: "anywhere" }}>
                    {selectedUser.email}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Phone
                  </Typography>

                  <Typography>{selectedUser.phone || "-"}</Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">
                    Account Status
                  </Typography>

                  <Typography>
                    {selectedUser.isActive ? "Active" : "Inactive"}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseDetail} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDelete}
        maxWidth="xs"
        fullWidth
        aria-labelledby="delete-user-dialog-title"
        aria-describedby="delete-user-dialog-description"
      >
        <DialogTitle id="delete-user-dialog-title">Delete User</DialogTitle>

        <DialogContent>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "flex-start",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 44,
                height: 44,
                borderRadius: "50%",
                bgcolor: "error.light",
                color: "error.main",
                flexShrink: 0,
              }}
            >
              <DeleteOutlineIcon />
            </Box>

            <Box sx={{ flex: 1 }}>
              <DialogContentText id="delete-user-dialog-description">
                Are you sure you want to delete this user?
              </DialogContentText>

              {selectedUser && (
                <Box
                  sx={{
                    mt: 2,
                    p: 2,
                    borderRadius: 1,
                    bgcolor: "action.hover",
                  }}
                >
                  <Typography sx={{ fontWeight: 600 }}>
                    {selectedUser.fullName}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    {selectedUser.email}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    Username: {selectedUser.username}
                  </Typography>
                </Box>
              )}

              <Typography variant="body2" color="error.main" sx={{ mt: 2 }}>
                This action cannot be undone.
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleCloseDelete}
            disabled={deleting}
            color="inherit"
          >
            Cancel
          </Button>

          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
            disabled={deleting || !selectedUser}
            startIcon={
              deleting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <DeleteOutlineIcon />
              )
            }
          >
            {deleting ? "Deleting..." : "Delete User"}
          </Button>
        </DialogActions>
      </Dialog>

      <Box sx={{ width: "100%" }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            mb: 2,
          }}
        >
          <Button variant="outlined" onClick={handleClearFilters}>
            Clear Filters
          </Button>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            mb: 2,
            flexWrap: "wrap",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {selectedIds.length} user(s) selected
          </Typography>

          {selectedIds.length > 0 && (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Button
                variant="outlined"
                color="success"
                disabled={bulkLoading}
                onClick={() => handleBulkStatusChange(true)}
              >
                Activate Selected
              </Button>

              <Button
                variant="outlined"
                color="warning"
                disabled={bulkLoading}
                onClick={() => handleBulkStatusChange(false)}
              >
                Deactivate Selected
              </Button>

              <Button
                variant="contained"
                color="error"
                disabled={bulkLoading}
                onClick={handleBulkDelete}
              >
                Delete Selected
              </Button>
            </Box>
          )}
        </Box>

        <Box sx={{ height: 600, width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading || bulkLoading}
            rowCount={rowCount}
            pagination
            paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            pageSizeOptions={[10, 25, 50, 100]}
            sortingMode="client"
            sortModel={sortModel}
            onSortModelChange={setSortModel}
            filterMode="client"
            filterModel={filterModel}
            onFilterModelChange={setFilterModel}
            checkboxSelection
            disableRowSelectionOnClick
            rowSelectionModel={rowSelectionModel}
            onRowSelectionModelChange={setRowSelectionModel}
            keepNonExistentRowsSelected
            showToolbar
            slotProps={{
              toolbar: {
                showQuickFilter: true,
              },
            }}
          />
        </Box>
      </Box>
    </>
  );
}
