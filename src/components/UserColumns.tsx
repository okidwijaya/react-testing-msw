import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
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
  onDelete,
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
    type: "boolean",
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
        key="delete"
        icon={<DeleteOutlineIcon />}
        label="Delete User"
        onClick={() => onDelete(row)}
        showInMenu
      />,
    ],
  },
];
