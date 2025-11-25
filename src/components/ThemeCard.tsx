import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getThemeIcon, getThemeColor, getThemePrice } from "@/data/themes";

interface ThemeCardProps {
  name: string;
  tag: string;
  link: string;
  imageUrl?: string | null;
  price?: string | null;
}

const ThemeCard = ({ name, tag, link, imageUrl, price: customPrice }: ThemeCardProps) => {
  const icon = getThemeIcon(tag);
  const bgColor = getThemeColor(tag);
  const defaultPrice = getThemePrice(tag);
  const displayPrice = customPrice || defaultPrice;

  const handleViewTheme = () => {
    window.open(link, "_blank", "noopener,noreferrer");
  };

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:-translate-y-2 shadow-card hover:shadow-hover bg-gradient-card border-border/50 animate-scale-in">
      <div
        className="h-48 md:h-56 lg:h-64 flex flex-col items-center justify-center p-6 relative overflow-hidden"
        style={{ backgroundColor: bgColor }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <>
            <div className="text-6xl mb-3 transition-transform duration-300 group-hover:scale-110">
              {icon}
            </div>
            <div className="text-sm font-medium text-foreground/70 text-center px-2">
              {tag}
            </div>
          </>
        )}
      </div>
      <div className="p-6">
        <h3 className="font-semibold text-lg mb-2 text-center text-card-foreground">
          {name}
        </h3>
        {displayPrice && (
          <p className="text-center italic font-medium text-primary mb-4">
            {displayPrice}
          </p>
        )}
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
