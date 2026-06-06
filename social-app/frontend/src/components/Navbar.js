import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Button, Avatar, Box,
  IconButton, Menu, MenuItem, Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleLogout = () => {
    setAnchorEl(null);
    logoutUser();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <AppBar position="sticky" elevation={1} sx={{ bgcolor: 'white', color: 'text.primary' }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Brand */}
        <Typography
          variant="h6"
          fontWeight={800}
          color="primary"
          sx={{ cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          SocialSpark ✨
        </Typography>

        {/* Right side */}
        {user ? (
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="body2" color="text.secondary" display={{ xs: 'none', sm: 'block' }}>
              @{user.username}
            </Typography>
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small">
              <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontWeight: 700, fontSize: 16 }}>
                {user.username?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box px={2} py={1}>
                <Typography fontWeight={700}>{user.username}</Typography>
                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Box display="flex" gap={1}>
            <Button variant="outlined" size="small" onClick={() => navigate('/login')}>
              Log In
            </Button>
            <Button variant="contained" size="small" onClick={() => navigate('/signup')}>
              Sign Up
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
