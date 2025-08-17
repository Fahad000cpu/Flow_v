// src/app/page.tsx
"use client";

import { useState, useEffect } from "react";
import { ProductCard } from "@/components/product-card";
import { AdCard } from "@/components/ad-card";
import { db } from "@/lib/firebase";
import { Product, Ad } from "@/types";
import { collection, onSnapshot, doc, updateDoc, deleteDoc, addDoc } from "firebase/firestore";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Edit, Trash2, PlusCircle, Search, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";


// Mock function to get ads. In a real app, this would come from an ad service.
async function getAds(): Promise<Ad[]> {
  return [
    {
      id: 'ad-1',
      title: 'Streamline Your Workflow',
      description: 'The ultimate tool for designers and developers. Try it now!',
      imageUrl: 'https://placehold.co/600x600.png',
      ctaText: 'Learn More',
      ctaUrl: '#',
      dataAiHint: 'modern office',
    },
    {
      id: 'ad-2',
      title: 'Sustainable Fashion',
      description: 'Discover eco-friendly clothing that looks as good as it feels.',
      imageUrl: 'https://placehold.co/600x600.png',
      ctaText: 'Shop Collection',
      ctaUrl: '#',
      dataAiHint: 'sustainable fashion',
    }
  ];
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // State for the form fields
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState<number | string>('');
  const [productDescription, setProductDescription] = useState('');
  const [productImageUrl, setProductImageUrl] = useState('');
  const [productDataAiHint, setProductDataAiHint] = useState('');
  const [productBuyUrl, setProductBuyUrl] = useState('');

  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    setLoading(true);
    const productsCol = collection(db, "products");
    const unsubscribe = onSnapshot(productsCol, (snapshot) => {
        const productList = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Product[];
        setProducts(productList);
        setLoading(false);
    }, (error) => {
        console.error("Firestore snapshot error:", error);
        setLoading(false);
    });

    getAds().then(setAds);

    return () => unsubscribe();
  }, []);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(product.price);
    setProductDescription(product.description);
    setProductImageUrl(product.imageUrl);
    setProductDataAiHint(product.dataAiHint || '');
    setProductBuyUrl(product.buyUrl || '');
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setProductName('');
    setProductPrice('');
    setProductDescription('');
    setProductImageUrl('https://placehold.co/600x600.png');
    setProductDataAiHint('');
    setProductBuyUrl('');
    setIsDialogOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }
    try {
        await deleteDoc(doc(db, "products", productId));
        toast({
            title: "Product Deleted",
            description: "The product has been successfully removed.",
            variant: "destructive"
        })
    } catch (error) {
        console.error("Error deleting product:", error);
        toast({
            title: "Error",
            description: "There was a problem deleting the product.",
            variant: "destructive"
        });
    }
  }

  async function onProductSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    
    const productData = {
        name: productName,
        price: Number(productPrice),
        description: productDescription,
        imageUrl: productImageUrl,
        dataAiHint: productDataAiHint,
        buyUrl: productBuyUrl
    };
    
    try {
      if (editingProduct) {
        const productRef = doc(db, "products", editingProduct.id);
        await updateDoc(productRef, productData);
        toast({ title: "Product Updated", description: "The product details have been saved." });
      } else {
        await addDoc(collection(db, "products"), {
            ...productData,
            likes: 0,
            comments: 0,
            tags: [],
        });
        toast({ title: "Product Added", description: "The new product is now live." });
      }
      setIsDialogOpen(false);
      setEditingProduct(null);
    } catch (error) {
        console.error("Error saving product: ", error);
        toast({ title: "Error", description: "There was a problem saving the product.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  }

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const items = [];
  let adIndex = 0;
  for (let i = 0; i < filteredProducts.length; i++) {
    items.push({ type: 'product', data: filteredProducts[i] });
    // Insert an ad after every 3 products
    if ((i + 1) % 3 === 0 && adIndex < ads.length) {
      items.push({ type: 'ad', data: ads[adIndex] });
      adIndex++;
    }
  }

  return (
    <>
    <div className="container mx-auto px-4 py-8">
      
       <section className="relative text-center py-20 md:py-32 px-4 rounded-xl overflow-hidden bg-gradient-to-br from-secondary via-background to-accent/30">
        <div className="absolute inset-0 bg-grid-zinc-300/20 dark:bg-grid-zinc-700/20 [mask-image:linear-gradient(to_bottom,white_20%,transparent_100%)]"></div>
        <div className="relative z-10">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-accent to-primary">
            Find Your Niche.
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore a universe of unique products, hand-picked and shared by a community of passionate curators. Your next favorite thing is just a click away.
            </p>
        </div>
      </section>
        
      {isAdmin && (
        <div className="my-8 flex justify-center">
            <Button onClick={handleAddNew} size="lg">
                <PlusCircle className="mr-2 h-4 w-4"/>
                Add New Product
            </Button>
        </div>
      )}

      <div className="relative my-8 max-w-lg mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
        placeholder="Search for products by name..."
        className="pl-12 text-base h-12 rounded-full shadow-sm"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        />
       </div>

      {loading ? (
         <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[450px] w-full rounded-xl" />)}
         </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            if (item.type === 'product') {
              const product = item.data as Product;
              return (
                <div key={product.id} className="relative group animate-in fade-in-0 zoom-in-95" style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}>
                  <ProductCard product={product} />
                  {isAdmin && (
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <Button size="icon" variant="outline" className="bg-background/80 rounded-full h-9 w-9" onClick={() => handleEdit(product)}>
                            <Edit className="h-4 w-4"/>
                        </Button>
                        <Button size="icon" variant="destructive" className="rounded-full h-9 w-9" onClick={() => handleDelete(product.id)}>
                            <Trash2 className="h-4 w-4"/>
                        </Button>
                    </div>
                  )}
                </div>
              );
            } else {
              return <AdCard key={item.data.id} ad={item.data as Ad} />;
            }
          })}
        </div>
      ) : (
        <div className="text-center py-20 px-4">
            <h2 className="text-2xl font-semibold mb-2">No Products Found</h2>
            <p className="text-muted-foreground">
                {searchTerm ? `Your search for "${searchTerm}" did not match any products.` : 'No products have been added yet. Come back soon!'}
            </p>
        </div>
      )}
    </div>

    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
        <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onProductSubmit} className="space-y-4">
            <div>
                <Label htmlFor="name">Product Name</Label>
                <Input id="name" placeholder="e.g. Ceramic Vase" value={productName} onChange={(e) => setProductName(e.target.value)} required />
            </div>
            <div>
                <Label htmlFor="price">Price (INR)</Label>
                <Input id="price" type="number" placeholder="e.g. 2500" value={productPrice} onChange={(e) => setProductPrice(e.target.value)} required />
            </div>
            <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" placeholder="Describe the product" value={productDescription} onChange={(e) => setProductDescription(e.target.value)} required />
            </div>
            <div>
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input id="imageUrl" placeholder="https://placehold.co/600x600.png" value={productImageUrl} onChange={(e) => setProductImageUrl(e.target.value)} required />
            </div>
            <div>
                <Label htmlFor="dataAiHint">AI Hint</Label>
                <Input id="dataAiHint" placeholder="e.g. ceramic vase" value={productDataAiHint} onChange={(e) => setProductDataAiHint(e.target.value)} />
            </div>
            <div>
                <Label htmlFor="buyUrl">Buy URL</Label>
                <Input id="buyUrl" placeholder="https://example.com/product/123" value={productBuyUrl} onChange={(e) => setProductBuyUrl(e.target.value)} />
            </div>
            <DialogFooter>
                <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
                </DialogClose>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Product
                </Button>
            </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
    </>
  );
}
