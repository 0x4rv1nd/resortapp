import React from 'react';
import LoginForm from '@/components/LoginForm';
import { Security } from '@mui/icons-material';

export default function SuperAdminLoginPage() {
  return (
    <div className="min-h-screen bg-[#111111] flex flex-col items-center justify-center p-4">
      <div className="mb-6 flex flex-col items-center">
        <Security sx={{ fontSize: 48, color: '#f59e0b', mb: 2 }} />
        <h1 className="text-2xl font-bold text-white">Super Admin Portal</h1>
      </div>
      <div className="w-full max-w-md">
        <LoginForm 
          title="System Login" 
          subtitle="Authorized personnel only." 
          redirectUrl="/admin" 
          hideRegisterContext={true}
        />
      </div>
    </div>
  );
}
