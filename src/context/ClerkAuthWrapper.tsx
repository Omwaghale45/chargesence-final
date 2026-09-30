import React from 'react';
import { ClerkProvider, useUser, useClerk } from '@clerk/clerk-react';

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';

export const isClerkConfigured = Boolean(CLERK_PUBLISHABLE_KEY && CLERK_PUBLISHABLE_KEY.startsWith('pk_'));

export function ClerkAuthWrapper({ children }: { children: React.ReactNode }) {
  if (!isClerkConfigured) {
    // When Clerk key is not provided in .env, seamlessly render children with standard AuthProvider
    return <>{children}</>;
  }

  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
      <ClerkUserSynchronizer>
        {children}
      </ClerkUserSynchronizer>
    </ClerkProvider>
  );
}

function ClerkUserSynchronizer({ children }: { children: React.ReactNode }) {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();

  React.useEffect(() => {
    if (isLoaded && isSignedIn && clerkUser) {
      // Sync Clerk user to local storage and session
      const driverAccount = {
        id: clerkUser.id,
        username: clerkUser.username || clerkUser.primaryEmailAddress?.emailAddress.split('@')[0] || 'clerk_user',
        name: clerkUser.fullName || clerkUser.firstName || 'EV Driver (Clerk Auth)',
        role: (clerkUser.publicMetadata?.role as any) || 'user',
        email: clerkUser.primaryEmailAddress?.emailAddress || 'driver@chargesense.ai',
        avatar: clerkUser.imageUrl || 'EV',
        vehicleModel: (clerkUser.publicMetadata?.vehicleModel as string) || 'Tata Nexon EV Max (40.5 kWh)',
        organization: 'Clerk Verified EV Driver',
        authProvider: 'Clerk-Vercel'
      };

      try {
        localStorage.setItem('chargesense_auth_user', JSON.stringify(driverAccount));
        localStorage.setItem('chargesense_clerk_active', 'true');
        window.dispatchEvent(new CustomEvent('chargesense_auth_sync', { detail: driverAccount }));
        
        // Sync driver profile & login event directly to MongoDB Atlas
        import('../services/apiService').then(({ syncDriverLoginToDb }) => {
          syncDriverLoginToDb({
            clerkId: clerkUser.id,
            email: driverAccount.email,
            name: driverAccount.name,
            vehicleModel: driverAccount.vehicleModel,
            loginMethod: 'CLERK'
          });
        });

        // Automatic redirection to EV Driver portal if on landing page or public root
        if (window.location.pathname === '/' || window.location.pathname === '/dashboard') {
          window.location.href = '/user/nearest';
        }
      } catch (e) {
        console.warn('Failed to sync Clerk driver account:', e);
      }
    }
  }, [clerkUser, isLoaded, isSignedIn]);

  return <>{children}</>;
}

export function useClerkAuthBridge() {
  if (!isClerkConfigured) {
    return { isClerkEnabled: false, clerkUser: null, openClerkSignIn: () => {} };
  }
  
  try {
    const clerk = useClerk();
    const { user } = useUser();
    return {
      isClerkEnabled: true,
      clerkUser: user,
      openClerkSignIn: () => clerk.openSignIn(),
      openClerkSignUp: () => clerk.openSignUp(),
      clerkSignOut: () => clerk.signOut()
    };
  } catch {
    return { isClerkEnabled: false, clerkUser: null, openClerkSignIn: () => {} };
  }
}
