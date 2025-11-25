import { useState, useEffect } from "react";
import ThemeCard from "@/components/ThemeCard";
import CategoryFilter from "@/components/CategoryFilter";
import { categories } from "@/data/themes";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Theme {
  id: string;
  name: string;
  tag: string;
  link: string;
  price: string | null;
  image_url: string | null;
}

const Index = () => {
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadThemes();
  }, []);

  const loadThemes = async () => {
    try {
      const { data, error } = await supabase
        .from("themes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setThemes(data || []);
    } catch (error) {
      console.error("Error loading themes:", error);
      toast.error("Gagal memuat tema");
    } finally {
      setLoading(false);
    }
  };

  const filteredThemes =
    activeCategory === "Semua"
      ? themes
      : themes.filter((theme) => theme.tag === activeCategory);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="py-12 md:py-16 lg:py-20 px-4 md:px-6 text-center">
        <h1 className="mb-4 text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent animate-fade-in">
          Koleksi Tema Undangan Website
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground px-4 animate-fade-in">
          Pilih tema undangan website yang sempurna untuk momen spesial Anda
        </p>
      </header>

      {/* Category Menu */}
      <nav className="px-4 md:px-6 mb-12">
        <div className="max-w-6xl mx-auto">
          <CategoryFilter
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        </div>
      </nav>

      {/* Theme Grid */}
      <main className="flex-1 px-4 md:px-6 pb-16">
        <div className="max-w-6xl mx-auto">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-xl text-muted-foreground">Memuat tema...</p>
            </div>
          ) : filteredThemes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
              {filteredThemes.map((theme) => (
                <ThemeCard
                  key={theme.id}
                  name={theme.name}
                  tag={theme.tag}
                  link={theme.link}
                  imageUrl={theme.image_url}
                  price={theme.price}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-xl text-muted-foreground">
                Tidak ada tema yang ditemukan untuk kategori ini.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center px-4 bg-card border-t border-border/50">
        <p className="text-sm text-muted-foreground">
          © 2025 ZWITA Invitation. Semua hak dilindungi.
        </p>
      </footer>
    </div>
  );
};

export default Index;
