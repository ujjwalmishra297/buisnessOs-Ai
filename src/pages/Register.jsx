import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, Lock, User, Briefcase, Plus, ArrowLeft } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export const Register = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const registerUser = useStore((state) => state.register);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      companyName: '',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Registers company and sets user as Company Owner
      await registerUser(
        data.email,
        data.password,
        data.fullName,
        'Company Owner',
        data.companyName
      );
      navigate('/dashboard');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-panel border border-white/10 rounded-xl p-8 shadow-2xl bg-slate-950/60 backdrop-blur-lg">
      <h2 className="text-xl font-bold font-display text-white mb-1">
        Provision New Workspace
      </h2>
      <p className="text-xs text-slate-400 mb-6">
        Initialize a secure, isolated multi-tenant environment.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          {...register('fullName', { required: 'Name is required' })}
          label="Full Name"
          placeholder="e.g. Sarah Jenkins"
          type="text"
          icon={User}
          error={errors.fullName}
          className="dark"
        />

        <Input
          {...register('companyName', { required: 'Company name is required' })}
          label="Company / Tenant Name"
          placeholder="e.g. Acme Corp"
          type="text"
          icon={Briefcase}
          error={errors.companyName}
          className="dark"
        />

        <Input
          {...register('email', { required: 'Email is required' })}
          label="Business Email"
          placeholder="e.g. owner@acme.com"
          type="email"
          icon={Mail}
          error={errors.email}
          className="dark"
        />

        <Input
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 6, message: 'Password must be at least 6 characters' },
          })}
          label="Set Password"
          placeholder="••••••••"
          type="password"
          icon={Lock}
          error={errors.password}
          className="dark"
        />

        <Button
          type="submit"
          className="w-full mt-2"
          isLoading={isSubmitting}
          icon={Plus}
        >
          Initialize Tenant OS
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-400 flex items-center justify-center space-x-1">
        <Link
          to="/login"
          className="font-semibold text-slate-400 hover:text-white flex items-center"
        >
          <ArrowLeft className="w-3 h-3 mr-1" /> Back to authenticate session
        </Link>
      </div>
    </div>
  );
};

export default Register;
