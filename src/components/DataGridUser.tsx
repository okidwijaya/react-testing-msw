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
  Typography,
} from "@mui/material";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";

import {
  DataGrid,
  type GridFilterModel,
  type GridPaginationModel,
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

  const handleEdit = useCallback((user: User) => {
    console.log("Edit user:", user);
  }, []);

  const handleToggleStatus = useCallback((user: User) => {
    console.log("Toggle user status:", user);
  }, []);

  const handleDelete = useCallback((user: User) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  }, []);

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

        <Box sx={{ height: 600, width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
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
