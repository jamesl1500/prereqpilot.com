import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isApiPath, isUnder, PROTECTED_PAGES, requiresAuth } from '@/lib/routes';

/**
 * Creates a Supabase client for use in Middleware
 * This ensures auth cookies are properly managed for protected routes
 */
export async function updateSession(request: NextRequest) {
  const supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get user role from metadata
  const userRole = user?.user_metadata?.role;

  const { pathname } = request.nextUrl;

  if (!user && requiresAuth(pathname)) {
    if (isApiPath(pathname)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Role-based access control for institution admins
  if (user && userRole === 'institution_admin') {
    const path = request.nextUrl.pathname;
    
    // Student-only pages that institution admins cannot access
    const isAccessingStudentPage = PROTECTED_PAGES.some(
      (page) => page !== '/reset-password' && isUnder(path, page)
    );

    if (isAccessingStudentPage) {
      const url = request.nextUrl.clone();
      url.pathname = '/institution/dashboard';
      return NextResponse.redirect(url);
    }
  }

  // Role-based access control for students (prevent access to institution pages)
  if (user && userRole !== 'institution_admin') {
    const path = request.nextUrl.pathname;
    
    // Institution-only pages that students cannot access
    const isInstitutionAdminArea = path === '/institution' || path.startsWith('/institution/');
    if (isInstitutionAdminArea) {
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
  }

  // If user is authenticated and trying to access login/signup, redirect based on role
  if (
    user &&
    (request.nextUrl.pathname.startsWith('/login') ||
     request.nextUrl.pathname.startsWith('/signup') ||
     request.nextUrl.pathname.startsWith('/forgot-password'))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = userRole === 'institution_admin' ? '/institution/dashboard' : '/dashboard';
    return NextResponse.redirect(url);
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is.
  // If you're creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so: NextResponse.next({ request })
  // 2. Copy over the cookies, like so: supabaseResponse.cookies.getAll().forEach(...)
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  return supabaseResponse;
}
