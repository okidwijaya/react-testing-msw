import "./App.css";

import { Box, Container, Typography } from "@mui/material";

import UserDataGrid from "./components/DataGridUser";

function App() {
  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            mb: 1,
          }}
        >
          User Management
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Manage and monitor application users.
        </Typography>

        <UserDataGrid />
      </Box>
    </Container>
  );
}

export default App;
