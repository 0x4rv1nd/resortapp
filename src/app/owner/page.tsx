'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import LoginForm from '@/components/LoginForm';
import RegisterForm from '@/components/RegisterForm';

export default function OwnerPortalPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);

  const handleRegisterSuccess = () => {
    router.push('/owner/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#e8f0fe] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {isLogin ? (
          <LoginForm 
            title="Owner Login" 
            subtitle="Manage your resorts and view bookings." 
            redirectUrl="/owner/dashboard" 
            onSwitchToRegister={() => setIsLogin(false)}
          />
        ) : (
          <RegisterForm 
            title="Owner Registration" 
            subtitle="Create an account to list and manage your resorts." 
            onSuccess={handleRegisterSuccess}
            onSwitchToLogin={() => setIsLogin(true)}
            wantsToBeOwner={true}
          />
        )}
      </div>
    </div>
  );
}
