import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getThemePrice } from "@/data/themes";

interface ThemeCardProps {
  name: string;
  tag: string;
  link: string;
  icon: string;
  bgColor: string;
}

const ThemeCard = ({ name, tag, link, icon, bgColor }: ThemeCardProps) => {
  const handleViewTheme = () => {
    window.open(link, "_blank", "noopener,noreferrer");
  };

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:-translate-y-2 shadow-card hover:shadow-hover bg-gradient-card border-border/50 animate-scale-in">
      <div
        className="h-48 md:h-56 lg:h-64 flex flex-col items-center justify-center p-6"
        style={{ backgroundColor: bgColor }}
      >
        <div className="text-6xl mb-3 transition-transform duration-300 group-hover:scale-110">
          {icon}
        </div>
        <div className="text-sm font-medium text-foreground/70 text-center px-2">
          {tag}
        </div>
      </div>
      <div className="p-6">
        <h3 className="font-semibold text-lg mb-2 text-center text-card-foreground">
          {name}
        </h3>
        <p className="text-center italic font-medium text-primary mb-4">
          {getThemePrice(tag)}
        </p>
        <Button
          onClick={handleViewTheme}
          className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
          size="lg"
        >
          Lihat Tema
        </Button>
      </div>
    </Card>
  );
};

export default ThemeCard;
