import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ToggleOnOutlinedIcon from "@mui/icons-material/ToggleOnOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { Chip } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { GridActionsCellItem } from "@mui/x-data-grid";
import type { User } from "../types/user";

interface UserColumnActions {
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onToggleStatus: (user: User) => void;
}

export const getUserColumns = ({
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}: UserColumnActions): GridColDef<User>[] => [
  {
    field: "id",
    headerName: "ID",
    width: 80,
  },
  {
    field: "fullName",
    headerName: "Full Name",
    flex: 1,
    minWidth: 180,
  },
  {
    field: "username",
    headerName: "Username",
    flex: 1,
    minWidth: 140,
  },
  {
    field: "email",
    headerName: "Email",
    flex: 1,
    minWidth: 200,
  },
  {
    field: "phone",
    headerName: "Phone",
    width: 150,
  },
  {
    field: "isActive",
    headerName: "Status",
    width: 120,
    renderCell: ({ row }) => (
      <Chip
        label={row.isActive ? "Active" : "Inactive"}
        color={row.isActive ? "success" : "default"}
        size="small"
      />
    ),
  },
  {
    field: "actions",
    type: "actions",
    headerName: "Actions",
    width: 140,
    getActions: ({ row }) => [
      <GridActionsCellItem
        key="view"
        icon={<VisibilityOutlinedIcon />}
        label="View Details"
        onClick={() => onView(row)}
        showInMenu
      />,
      <GridActionsCellItem
        key="edit"
        icon={<EditOutlinedIcon />}
        label="Edit User"
        onClick={() => onEdit(row)}
        showInMenu
      />,
      <GridActionsCellItem
        key="status"
        icon={<ToggleOnOutlinedIcon />}
        label={row.isActive ? "Deactivate User" : "Activate User"}
        onClick={() => onToggleStatus(row)}
        showInMenu
      />,
      <GridActionsCellItem
        key="delete"
        icon={<DeleteOutlineIcon />}
        label="Delete User"
        onClick={() => onDelete(row)}
        showInMenu
      />,
    ],
  },
];
