import { Link } from 'react-router-dom';
import { Smartphone } from 'lucide-react';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-teal-600 via-cyan-700 to-slate-900">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-300 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
              <Smartphone className="w-8 h-8" />
            </div>
            <span className="text-2xl font-bold tracking-tight">Mobile Repair</span>
          </div>
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Fix it fast,<br />fix it right
          </h1>
          <p className="text-lg text-teal-100 max-w-md leading-relaxed">
            Manage phone repairs, track service requests, and keep your customers happy — all in one place.
          </p>
          <div className="mt-12 flex gap-8">
            <div>
              <p className="text-3xl font-bold">500+</p>
              <p className="text-teal-200 text-sm">Repairs Done</p>
            </div>
            <div>
              <p className="text-3xl font-bold">2K+</p>
              <p className="text-teal-200 text-sm">Happy Customers</p>
            </div>
            <div>
              <p className="text-3xl font-bold">4.9★</p>
              <p className="text-teal-200 text-sm">Rating</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="p-2 bg-teal-600 rounded-xl">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-800">Mobile Repair</span>
          </div>

          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 p-8 border border-slate-100">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
              <p className="text-slate-500 mt-1">{subtitle}</p>
            </div>
            {children}
          </div>

          <p className="text-center text-sm text-slate-400 mt-6">
            © 2026 Mobile Repair. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
