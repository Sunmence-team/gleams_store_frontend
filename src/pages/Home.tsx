import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaPersonWalking } from "react-icons/fa6";
import { MdOutlineShoppingCart } from "react-icons/md";
import { GoPlus } from "react-icons/go";
import { PiMinusThin } from "react-icons/pi";
import { toast } from "sonner";
import Cart from "../components/Cart.tsx";
import { getErrorMessage } from "../helpers/api";
import { useCategories } from "../hooks/useCategories";
import { useProducts } from "../hooks/useProducts";
import type { TableColumnProps } from "../lib/interfaces";
import { formatterUtility } from "../helpers/formatterUtility";
import { isCategoryVisible } from "../services/categoryService";
import ReusableTable from "../utility/ReusableTable";

interface ProductProps {
  id: number;
  items: string;
  price: number;
  in_stock: number;
  total_sold: number;
  category: string;
}

interface CartItemProps extends ProductProps {
  quantity: number;
}

const Home = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categorySearch, setCategorySearch] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [cart, setCart] = useState<CartItemProps[]>([]);
  const { data: products = [], isLoading, error } = useProducts(searchQuery);
  const { data: categories = [], isLoading: isLoadingCategories } =
    useCategories(categorySearch);

  const visibleCategories = categories.filter((category) =>
    isCategoryVisible(category.status),
  );

  const role = localStorage.getItem("role");
  const availableProducts: ProductProps[] = products
    .map((product) => ({
      ...product,
      price: Number(product.price),
    }))
    .filter((product) =>
      selectedCategory
        ? product.category?.toLowerCase() === selectedCategory.toLowerCase()
        : true,
    );

  useEffect(() => {
    if (error) {
      toast.error(getErrorMessage(error, "Failed to load products"));
    }
  }, [error]);

  const getAvailableQuantity = (productId: number) => {
    const product = availableProducts.find((item) => item.id === productId);
    return product ? Number(product.in_stock) - Number(product.total_sold) : 0;
  };

  const handleAddToCart = (productToAdd: ProductProps) => {
    if (getAvailableQuantity(productToAdd.id) <= 0) {
      toast.error(`Sorry, ${productToAdd.items} is out of stock!`);
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === productToAdd.id);

      if (existing) {
        return prevCart.map((item) =>
          item.id === productToAdd.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      } else {
        return [...prevCart, { ...productToAdd, quantity: 1 }];
      }
    });
  };

  const handleIncreaseQuantity = (productId: number) => {
    const cartItem = cart.find((c) => c.id === productId);

    if (
      !cartItem ||
      Number(cartItem.in_stock) -
        Number(cartItem.total_sold) -
        cartItem.quantity <=
        0
    ) {
      toast.error(`Cannot add more. ${cartItem?.items} is out of stock!`);
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  const handleDecreaseQuantity = (productId: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const columns: TableColumnProps<ProductProps>[] = [
    {
      key: "items",
      label: "Product",
      className:
        "capitalize px-3 py-1 text-xs whitespace-nowrap font-medium border-x border-primary/10",
    },
    {
      key: "price",
      label: "Price",
      render: (product) => formatterUtility(product.price),
    },
    {
      key: "available",
      label: "Available",
      render: (product) => {
        const quantityInCart =
          cart.find((item) => item.id === product.id)?.quantity ?? 0;
        return getAvailableQuantity(product.id) - quantityInCart;
      },
    },
    {
      key: "order",
      label: "Order",
      className: "px-3 py-2 text-center",
      tableHeadingClassName: "text-center!",
      render: (product) => {
        const quantityInCart =
          cart.find((item) => item.id === product.id)?.quantity ?? 0;

        if (quantityInCart > 0) {
          return (
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                aria-label={`Decrease ${product.items} quantity`}
                title="Decrease quantity"
                className="flex size-8 items-center justify-center rounded-full border border-slate-300 transition hover:border-primary hover:bg-primary hover:text-white"
                onClick={() => handleDecreaseQuantity(product.id)}
              >
                <PiMinusThin />
              </button>
              <span className="min-w-5 text-center text-sm font-medium">
                {quantityInCart}
              </span>
              <button
                type="button"
                aria-label={`Increase ${product.items} quantity`}
                title="Increase quantity"
                className="flex size-8 items-center justify-center rounded-full border border-slate-300 transition hover:border-primary hover:bg-primary hover:text-white"
                onClick={() => handleIncreaseQuantity(product.id)}
              >
                <GoPlus />
              </button>
            </div>
          );
        }

        const isOutOfStock = getAvailableQuantity(product.id) <= 0;
        return (
          <button
            type="button"
            disabled={isOutOfStock}
            className="mx-auto inline-flex items-center justify-center gap-1 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-400"
            onClick={() => handleAddToCart(product)}
            title={isOutOfStock ? "Out of stock" : "Add to cart"}
          >
            <MdOutlineShoppingCart />
            Add
          </button>
        );
      },
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-10 pt-32 text-slate-900 md:pt-24">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur md:px-8">
        <div className="mx-auto flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between gap-4">
            <Link to="/home" className="flex items-center gap-3">
              <div>
                <h1 className="text-lg font-bold leading-tight">
                  Gleams Store
                </h1>
                <p className="text-xs text-slate-500">Everyday essentials</p>
              </div>
            </Link>
            <Link
              to={
                role === "admin"
                  ? "/dashboard/admin/products"
                  : "/dashboard/staff/overview"
              }
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white transition hover:opacity-90 md:hidden"
            >
              <FaPersonWalking />
              <span>Personnel</span>
            </Link>
          </div>

          <div className="flex w-full items-center gap-3 md:max-w-2xl">
            <label htmlFor="searchQuery" className="sr-only">
              Search products
            </label>
            <input
              type="search"
              name="searchQuery"
              id="searchQuery"
              placeholder="Search products..."
              value={searchQuery}
              className="h-11 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10"
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <Link
              to={
                role === "admin"
                  ? "/dashboard/admin/overview"
                  : "/dashboard/staff/overview"
              }
              className="hidden h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition hover:opacity-90 md:inline-flex"
            >
              <FaPersonWalking />
              <span>Personnel</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex flex-col gap-6 px-4 md:flex-row md:items-start md:px-8">
        <section className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Shop products</h2>
              <p className="text-sm text-slate-500">
                Browse available items and add them to the order.
              </p>
            </div>
            {!isLoading && !error && (
              <span className="text-sm text-slate-500">
                {availableProducts.length}{" "}
                {availableProducts.length === 1 ? "product" : "products"}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  selectedCategory === ""
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All
              </button>
              {isLoadingCategories ? (
                <span className="text-xs text-slate-400">
                  Loading categories...
                </span>
              ) : (
                visibleCategories.map((category) => {
                  const isActive =
                    selectedCategory.toLowerCase() ===
                    category.name.toLowerCase();
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategory(isActive ? "" : category.name)
                      }
                      className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition cursor-pointer ${
                        isActive
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {category.name}
                    </button>
                  );
                })
              )}
            </div>
            <input
              type="search"
              name="categorySearch"
              aria-label="Search categories"
              placeholder="Filter categories..."
              value={categorySearch}
              onChange={(event) => setCategorySearch(event.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs outline-none transition focus:border-primary focus:bg-white sm:w-48"
            />
          </div>

          {(searchQuery || selectedCategory) && (
            <p className="border-b border-slate-100 px-5 py-3 text-sm text-slate-600">
              {searchQuery && (
                <>
                  Results for{" "}
                  <span className="font-semibold text-primary">
                    &ldquo;{searchQuery}&rdquo;
                  </span>
                </>
              )}
              {searchQuery && selectedCategory && " in "}
              {selectedCategory && (
                <span className="font-semibold capitalize text-primary">
                  {selectedCategory}
                </span>
              )}
            </p>
          )}

          <ReusableTable
            columns={columns}
            data={availableProducts}
            isLoading={isLoading}
            error={
              error ? getErrorMessage(error, "Failed to load products") : null
            }
            hasPagination={false}
            hasSerialNo={false}
          />
        </section>

        <aside className="w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:sticky md:top-24 md:w-[380px] md:shrink-0">
          <Cart
            cart={cart}
            handleClearCart={handleClearCart}
            handleRemoveFromCart={handleRemoveFromCart}
            handleIncreaseQuantity={handleIncreaseQuantity}
            handleDecreaseQuantity={handleDecreaseQuantity}
          />
        </aside>
      </main>
    </div>
  );
};

export default Home;
