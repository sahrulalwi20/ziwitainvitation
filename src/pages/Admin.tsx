import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trash2, Upload, Plus } from "lucide-react";
import { Label } from "@/components/ui/label";

interface Theme {
  id: string;
  name: string;
  tag: string;
  link: string;
  price: string | null;
  image_url: string | null;
}

const Admin = () => {
  const navigate = useNavigate();
  const [themes, setThemes] = useState<Theme[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTheme, setEditingTheme] = useState<Theme | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      navigate("/admin-login");
      return;
    }

    // Verify token validity
    try {
      const decoded = JSON.parse(atob(token));
      if (decoded.expires < Date.now()) {
        localStorage.removeItem("admin_token");
        navigate("/admin-login");
        return;
      }
    } catch {
      localStorage.removeItem("admin_token");
      navigate("/admin-login");
      return;
    }

    loadThemes();
  }, [navigate]);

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

  const handleImageUpload = async (file: File, themeId?: string) => {
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("theme-images")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("theme-images")
        .getPublicUrl(filePath);

      if (themeId) {
        const { error: updateError } = await supabase
          .from("themes")
          .update({ image_url: publicUrl })
          .eq("id", themeId);

        if (updateError) throw updateError;
      }

      toast.success("Gambar berhasil diupload");
      loadThemes();
      return publicUrl;
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Gagal mengupload gambar");
      return null;
    }
  };

  const handleDeleteImage = async (themeId: string, imageUrl: string | null) => {
    if (!imageUrl) return;

    try {
      const filePath = imageUrl.split("/").pop();
      if (filePath) {
        await supabase.storage.from("theme-images").remove([filePath]);
      }

      const { error } = await supabase
        .from("themes")
        .update({ image_url: null })
        .eq("id", themeId);

      if (error) throw error;

      toast.success("Gambar berhasil dihapus");
      loadThemes();
    } catch (error) {
      console.error("Error deleting image:", error);
      toast.error("Gagal menghapus gambar");
    }
  };

  const handleSaveTheme = async (theme: Partial<Theme>) => {
    try {
      if (theme.id) {
        const { error } = await supabase
          .from("themes")
          .update({
            name: theme.name,
            tag: theme.tag,
            link: theme.link,
            price: theme.price,
          })
          .eq("id", theme.id);

        if (error) throw error;
        toast.success("Tema berhasil diupdate");
      } else {
        const { error } = await supabase.from("themes").insert([
          {
            name: theme.name,
            tag: theme.tag,
            link: theme.link,
            price: theme.price,
          },
        ]);

        if (error) throw error;
        toast.success("Tema berhasil ditambahkan");
      }

      setEditingTheme(null);
      setIsAddingNew(false);
      loadThemes();
    } catch (error) {
      console.error("Error saving theme:", error);
      toast.error("Gagal menyimpan tema");
    }
  };

  const handleDeleteTheme = async (themeId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus tema ini?")) return;

    try {
      const { error } = await supabase.from("themes").delete().eq("id", themeId);

      if (error) throw error;

      toast.success("Tema berhasil dihapus");
      loadThemes();
    } catch (error) {
      console.error("Error deleting theme:", error);
      toast.error("Gagal menghapus tema");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    navigate("/admin-login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Admin Panel - Kelola Tema</h1>
          <div className="flex gap-4">
            <Button onClick={() => setIsAddingNew(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Tema Baru
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>

        {(isAddingNew || editingTheme) && (
          <Card className="p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              {editingTheme ? "Edit Tema" : "Tambah Tema Baru"}
            </h2>
            <ThemeForm
              theme={editingTheme || undefined}
              onSave={handleSaveTheme}
              onCancel={() => {
                setEditingTheme(null);
                setIsAddingNew(false);
              }}
              onImageUpload={handleImageUpload}
            />
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {themes.map((theme) => (
            <Card key={theme.id} className="p-4">
              <div className="aspect-video bg-muted rounded-lg mb-4 relative overflow-hidden">
                {theme.image_url ? (
                  <img
                    src={theme.image_url}
                    alt={theme.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    Tidak ada gambar
                  </div>
                )}
                <div className="absolute top-2 right-2 flex gap-2">
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file, theme.id);
                      }}
                    />
                    <Button size="sm" variant="secondary">
                      <Upload className="w-4 h-4" />
                    </Button>
                  </label>
                  {theme.image_url && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteImage(theme.id, theme.image_url)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              <h3 className="font-semibold text-lg mb-2">{theme.name}</h3>
              <p className="text-sm text-muted-foreground mb-1">Tag: {theme.tag}</p>
              <p className="text-sm text-primary font-medium mb-4">
                {theme.price || "Belum ada harga"}
              </p>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setEditingTheme(theme)}
                >
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleDeleteTheme(theme.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ThemeFormProps {
  theme?: Theme;
  onSave: (theme: Partial<Theme>) => void;
  onCancel: () => void;
  onImageUpload: (file: File) => Promise<string | null>;
}

const ThemeForm = ({ theme, onSave, onCancel }: ThemeFormProps) => {
  const [formData, setFormData] = useState({
    name: theme?.name || "",
    tag: theme?.tag || "",
    link: theme?.link || "",
    price: theme?.price || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, id: theme?.id });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Nama Tema</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="tag">Tag/Kategori</Label>
        <Input
          id="tag"
          value={formData.tag}
          onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="link">Link Tema</Label>
        <Input
          id="link"
          type="url"
          value={formData.link}
          onChange={(e) => setFormData({ ...formData, link: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="price">Harga (contoh: Rp. 95.000)</Label>
        <Input
          id="price"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit">Simpan</Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
      </div>
    </form>
  );
};

export default Admin;