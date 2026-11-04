import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <main style={{ maxWidth: 600, margin: "0 auto", padding: "2rem" }}>
      <h1>Quiztopi</h1>
      <p>A real-time quiz application.</p>

      {user ? (
        <p>Logged in as: {user.email}</p>
      ) : (
        <p>You are not logged in.</p>
      )}
    </main>
  );
}

