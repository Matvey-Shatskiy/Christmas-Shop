import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  AppBar,
  Badge,
  Box,
  Button,
  Toolbar,
  Typography,
} from '@mui/material';
import { useCart } from '../../hooks/useCart';

export default function Header() {
  const { pathname } = useLocation();

  const token = localStorage.getItem('token');
  const storedUserId = localStorage.getItem('userId');
  const userId = token && storedUserId ? storedUserId : null;

  const isAuthenticated = Boolean(userId);
  const isAuthPage = pathname === '/login' || pathname === '/register';
  const showPrivateNavigation = isAuthenticated && !isAuthPage;

  const { itemCount } = useCart(userId);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        borderRadius: '0 0 20px 20px',
        borderBottom: '1px solid #EAEAEA',
        bgcolor: 'white',
        boxShadow: '-12px 14px 24px #ff4646, 12px 14px 24px rgba(255, 255, 255, 0.35)',
      }}
    >
      <Toolbar
        sx={{
          minHeight: '64px',
          px: { xs: 2, sm: 5 },
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Button
          component={RouterLink}
          to="/main"
          color="inherit"
          sx={{ p: 0, minWidth: 0, gap: 1 }}
        >
          <Box
            component="img"
            src="/images/logo-snowflake.png"
            alt="Christmas Shop"
            sx={{ width: 20, height: 20 }}
          />
          <Typography component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
            | Christmas Shop
          </Typography>
        </Button>

        <Box
          component="nav"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 0.5, sm: 2 },
          }}
        >
          <Button
            disabled={!showPrivateNavigation}
            component={RouterLink}
            to="/main"
            color={"inherit"}
            sx={{
              color: pathname === '/main' ? 'primary.main' : 'text.primary',
            }}
          >
            Main
          </Button>

          <Button
            disabled={!showPrivateNavigation}
            component={RouterLink}
            to="/profile"
            color="inherit"
            sx={{
              color: pathname === '/profile' ? 'primary.main' : 'text.primary',
            }}
          >
            Profile
          </Button>

          <Badge
            badgeContent={showPrivateNavigation ? itemCount : 0}
            color="default"
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            sx={{
              '& .MuiBadge-badge': {
                color: 'primary.main',
                bgcolor: 'white',
                border: '1px solid #ff4646',
              },
            }}
          >
            <Button
              disabled={!showPrivateNavigation}
              component={RouterLink}
              to="/cart"
              variant="contained"
              sx={{ minWidth: { xs: 78, sm: 100 } }}
            >
              Cart
            </Button>
          </Badge>
        </Box>
      </Toolbar>
    </AppBar>
  );
}