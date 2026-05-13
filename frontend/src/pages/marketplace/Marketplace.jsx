import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  memo,
} from "react";
import { useNavigate } from "react-router-dom";
import ProductCard from "../../components/ProductCard/ProductCard";
import styles from "./Marketplace.module.css";
import { supabase } from "../../config/supabaseClient";
import {
  Search,
  LayoutGrid,
  Layers,
  ArrowRightLeft,
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronUp,
  Heart,
  Tag,
  Banknote,
  Star,
  Calendar,
  List,
  Check,
  Plus,
  Laptop,
  Armchair,
  BookOpen,
  Shirt,
  Bike,
  PlugZap,
  Dumbbell,
  Package,
  ShoppingBag,
  PartyPopper,
  Globe2,
} from "lucide-react";

const CATEGORIES = [
  {
    id: "electronics",
    label: "Electronics & Tech",
    icon: <Laptop size={16} />,
  },
  { id: "furniture", label: "Furniture & Decor", icon: <Armchair size={16} /> },
  {
    id: "books",
    label: "Books & Study Materials",
    icon: <BookOpen size={16} />,
  },
  {
    id: "clothing",
    label: "Clothing & Accessories",
    icon: <Shirt size={16} />,
  },
  { id: "vehicles", label: "Vehicles & Bikes", icon: <Bike size={16} /> },
  { id: "appliances", label: "Appliances", icon: <PlugZap size={16} /> },
  { id: "sports", label: "Sports & Fitness", icon: <Dumbbell size={16} /> },
  { id: "misc", label: "Miscellaneous", icon: <Package size={16} /> },
];

const CONDITIONS = ["Mint", "Like New", "Good", "Fair", "Poor"];

const SORT_OPTIONS = [
  { key: "newest", label: "Newest" },
  { key: "lowest_price", label: "Lowest Price" },
  { key: "trending", label: "Trending" },
];

const POSTING_DATE_OPTIONS = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "older", label: "Older" },
];

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/api`;

const SkeletonCard = memo(function SkeletonCard() {
  return (
    <div className={styles.skeleton}>
      <div className={`${styles.skeletonImg} ${styles.shimmer}`} />
      <div className={styles.skeletonBody}>
        <div
          className={`${styles.skeletonLine} ${styles.skeletonLineSm} ${styles.shimmer}`}
        />
        <div
          className={`${styles.skeletonLine} ${styles.skeletonLineLg} ${styles.shimmer}`}
        />
        <div className={`${styles.skeletonLine} ${styles.shimmer}`} />
      </div>
    </div>
  );
});

const SWIPE_THRESHOLD = 100;

const SwipeCard = memo(function SwipeCard({
  product,
  onLike,
  onPass,
  onSave,
  zIndex,
  isTop,
  currentUserId,
}) {
  const cardRef = useRef(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const currentX = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const rotate = offsetX / 20;
  const likeOp = Math.min(offsetX / SWIPE_THRESHOLD, 1);
  const passOp = Math.min(-offsetX / SWIPE_THRESHOLD, 1);

  const onPointerDown = useCallback(
    (e) => {
      if (!isTop) return;
      if (e.target.closest("button")) {
        return;
      }
      cardRef.current?.setPointerCapture(e.pointerId);
      startX.current = e.clientX;
      startY.current = e.clientY;
      currentX.current = 0;
      setDragging(true);
    },
    [isTop],
  );

  const onPointerMove = useCallback(
    (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX.current;
      currentX.current = dx;
      setOffsetX(dx);
    },
    [dragging],
  );

  const onPointerUp = useCallback(() => {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(currentX.current) >= SWIPE_THRESHOLD) {
      const dir = currentX.current > 0 ? "like" : "pass";
      setLeaving(true);
      setTimeout(() => {
        dir === "like" ? onLike(product.id) : onPass(product.id);
      }, 350);
    } else {
      setOffsetX(0);
    }
  }, [dragging, product.id, onLike, onPass]);

  const triggerLike = useCallback(() => {
    setLeaving(true);
    setOffsetX(400);
    setTimeout(() => onLike(product.id), 350);
  }, [product.id, onLike]);

  return (
    <div
      ref={cardRef}
      className={`${styles.swipeCardWrapper} ${leaving ? styles.swipeLeaving : ""}`}
      style={{
        zIndex,
        transform: `translateX(${offsetX}px) rotate(${rotate}deg)`,
        transition: dragging
          ? "none"
          : "transform 0.35s cubic-bezier(.4,0,.2,1)",
        cursor: isTop ? (dragging ? "grabbing" : "grab") : "default",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <div
        className={styles.swipeLikeStamp}
        style={{ opacity: likeOp, zIndex: 10 }}
      >
        LIKE 💚
      </div>
      <div
        className={styles.swipePassStamp}
        style={{ opacity: passOp, zIndex: 10 }}
      >
        PASS ✕
      </div>

      <div
        style={{
          pointerEvents: dragging ? "none" : "all",
          width: "100%",
          height: "100%",
        }}
      >
        <ProductCard
          product={product}
          currentUserId={currentUserId}
          onToggleLike={triggerLike}
          onToggleSave={() => onSave(product.id, product.is_saved)}
        />
      </div>
    </div>
  );
});

function UniSwitcher({ current, universities, onSelect, onClose }) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredUniversities = universities.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.domain.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className={styles.uniOverlay} onClick={onClose}>
      <div className={styles.uniModal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.uniModalHead}>
          <span className={styles.uniModalTitle}>Switch Campus</span>
          <button className={styles.uniCloseBtn} onClick={onClose}>
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        <div style={{ padding: "0 1rem 1rem 1rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#f3f4f6",
              borderRadius: "8px",
              padding: "0.5rem",
            }}
          >
            <Search size={16} color="#6b7280" style={{ marginRight: "8px" }} />
            <input
              type="text"
              placeholder="Search universities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: "none",
                background: "transparent",
                outline: "none",
                width: "100%",
                fontSize: "0.9rem",
              }}
            />
          </div>
        </div>

        <div className={styles.uniList}>
          {filteredUniversities.length > 0 ? (
            filteredUniversities.map((u) => (
              <button
                key={u.id}
                className={`${styles.uniItem} ${current.id === u.id ? styles.uniItemActive : ""}`}
                onClick={() => {
                  onSelect(u);
                  onClose();
                }}
              >
                <span
                  className={styles.uniItemDot}
                  style={{
                    background: current.id === u.id ? "var(--purple)" : "#ddd",
                  }}
                />
                <div style={{ textAlign: "left" }}>
                  <div className={styles.uniItemName}>{u.name}</div>
                  <div className={styles.uniItemDomain}>{u.domain}</div>
                </div>
                {current.id === u.id && (
                  <span className={styles.uniItemCheck}>
                    <Check size={16} strokeWidth={2.5} />
                  </span>
                )}
              </button>
            ))
          ) : (
            <div
              style={{ padding: "2rem", textAlign: "center", color: "#6b7280" }}
            >
              No campuses found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterSection({ icon, title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (

            <input
              type="range"
              min="0"
              max="50000"
              step="500"
              value={priceRange[0]}
              className={styles.rangeInput}
              onChange={(e) => setPriceRange([+e.target.value, priceRange[1]])}
            />
            <input
              type="range"
              min="0"
              max="50000"
              step="500"
              value={priceRange[1]}
              className={styles.rangeInput}
              onChange={(e) => setPriceRange([priceRange[0], +e.target.value])}
            />
          </div>
        </FilterSection>

        <FilterSection icon={<Star size={16} />} title="Item Condition">
          <div className={styles.conditionList}>
            {CONDITIONS.map((c) => (
              <button
                key={c}
                className={`${styles.conditionChip} ${selConditions.includes(c) ? styles.conditionChipActive : ""}`}
                onClick={() => toggleCondition(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </FilterSection>

        <FilterSection icon={<Heart size={16} />} title="My Wishlist">
          <button
            className={`${styles.toggleFilter} ${showWishlist ? styles.toggleFilterActive : ""}`}
            onClick={() => setShowWishlist((v) => !v)}
          >
            {showWishlist ? "✓ Showing saved items" : "Show my saved items"}
          </button>
        </FilterSection>

        <FilterSection icon={<Calendar size={16} />} title="Posting Date">
          <div className={styles.dateList}>
            {POSTING_DATE_OPTIONS.map((d) => (
              <button
                key={d.key}
                className={`${styles.dateChip} ${selPostingDate === d.key ? styles.dateChipActive : ""}`}
                onClick={() =>
                  setSelPostingDate((prev) => (prev === d.key ? "" : d.key))
                }
              >
                {d.label}
              </button>
            ))}
          </div>
        </FilterSection>

        {isHomeCampus && (
          <FilterSection icon={<List size={16} />} title="My Listings">
            <button
              className={`${styles.toggleFilter} ${showMyListings ? styles.toggleFilterActive : ""}`}
              onClick={() => setShowMyListings((v) => !v)}
            >
              {showMyListings
                ? "✓ Showing my listings"
                : "Show only my listings"}
            </button>
          </FilterSection>
        )}
      </div>

      {/* <-- NEW: Conditional Disclaimer vs "List New Item" Card */}
      {isForeignCampus ? (
        <div className={styles.visitorDisclaimer}>
          <div className={styles.disclaimerIcon}>
            <Globe2 size={20} />
          </div>
          <div className={styles.disclaimerTitle}>Exploring Another Campus</div>
          <div className={styles.disclaimerText}>
            Browse, like, and save freely. Buying and selling are reserved for
            your home campus.
          </div>
        </div>
      ) : (
        <div
          className={styles.listNewCard}
          onClick={() => {
            navigate("/sell");
            window.scrollTo({ top: 0, left: 0, behavior: "auto" });
          }}
        >
          <button className={styles.listNewIcon}>
            <Plus size={16} strokeWidth={2.5} />
          </button>
          <div className={styles.listNewTitle}>List New Item</div>
          <div className={styles.listNewSub}>Earn some campus cash</div>
        </div>
      )}

      {activeFilterCount > 0 && (
        <button className={styles.clearBtn} onClick={clearFilters}>
          <X size={14} /> Clear All Filters{" "}
          <span className={styles.clearBadge}>{activeFilterCount}</span>
        </button>
      )}
    </aside>
  );

  return (
    <div className={styles.root}>
      {/* <-- NEW: Hide FAB if on a foreign campus */}
      {!isForeignCampus && (
        <div style={{ position: "fixed", bottom: 32, right: 32, zIndex: 100 }}>
          <button
            className={`${styles.fab} ${styles.fabEnter}`}
            title="List a new item"
            onClick={() => {
              navigate("/sell");
              window.scrollTo({ top: 0, left: 0, behavior: "instant" });
            }}
          >
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>
      )}

      {showUniModal && (
        <UniSwitcher
          current={university}
          universities={universities}
          onSelect={handleSetUniversity}
          onClose={() => setShowUniModal(false)}
        />
      )}

      <div className={styles.sidebarWrap}>{SidebarContent}</div>

      {showMobileFilter && (
        <div
          className={styles.mobileDrawerOverlay}
          onClick={() => setShowMobileFilter(false)}
        >
          <div
            className={styles.mobileDrawer}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.mobileDrawerHandle} />
            {SidebarContent}
          </div>
        </div>
      )}

      <main className={styles.main}>
        <div className={styles.topBar}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>
              <Search size={18} />
            </span>
            <input
              type="search"
              placeholder="Search marketplace…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
            {searchQuery && (
              <button
                className={styles.searchClear}
                onClick={() => setSearchQuery("")}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className={styles.sortGroup}>
            <span className={styles.sortLabel}>Sort by:</span>
            {SORT_OPTIONS.map((s) => (
              <button
                key={s.key}
                className={`${styles.sortBtn} ${activeSort === s.key ? styles.sortBtnActive : ""}`}
                onClick={() => setActiveSort(s.key)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${viewMode === "grid" ? styles.viewBtnActive : ""}`}
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid size={16} /> <span>Grid</span>
            </button>
            <button
              className={`${styles.viewBtn} ${viewMode === "swipe" ? styles.viewBtnActive : ""}`}
              onClick={() => setViewMode("swipe")}
            >
              <Layers size={16} /> <span>Swipe</span>
            </button>
          </div>

          <button
            className={styles.mobileFilterBtn}
            onClick={() => setShowMobileFilter(true)}
          >
            <SlidersHorizontal size={20} />
            {activeFilterCount > 0 && (
              <span className={styles.mobileFilterBadge}>
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {viewMode === "grid" && (
          <>
            {loading ? (
              <div className={styles.grid}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : displayProducts.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>
                  <ShoppingBag size={56} strokeWidth={1.5} color="#d0d0d0" />
                </div>
                <h3 className={styles.emptyTitle}>
                  {searchQuery
                    ? `No results for "${searchQuery}"`
                    : showWishlist
                      ? "Your wishlist is empty"
                      : `No items listed in ${university.name} right now`}
                </h3>
                <p className={styles.emptyDesc}>
                  {showWishlist
                    ? "Explore the marketplace and save items you love."
                    : "Be the first to list something! Your campus is waiting."}
                </p>
                <div className={styles.emptyActions}>
                  {activeFilterCount > 0 && (
                    <button
                      className={styles.emptyBtnSecondary}
                      onClick={clearFilters}
                    >
                      Clear filters
                    </button>
                  )}

                  {/* <-- NEW: Hide "List an item" button in empty state if on foreign campus */}
                  {!isForeignCampus && (
                    <button
                      className={styles.emptyBtnPrimary}
                      onClick={() => navigate("/sell")}
                    >
                      <Plus size={16} /> List an item
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className={styles.grid}>
                {displayProducts.map((product, i) => (
                  <div
                    key={product.id}
                    className={styles.gridItem}
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <ProductCard
                      product={product}
                      currentUserId={currentUserId}
                      onCardClick={(id) => navigate(`/product/${id}`)}
                      onToggleLike={() =>
                        handleToggleGridLike(product.id, product.is_liked)
                      }
                      onToggleSave={() =>
                        handleToggleGridSave(product.id, product.is_saved)
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {viewMode === "swipe" && (
          <div className={styles.swipeViewWrap}>
            {loading ? (
              <div className={styles.swipeLoading}>
                <div className={styles.swipeSkeletonCard} />
                <p>Loading items…</p>
              </div>
            ) : swipeDeck.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>
                  <PartyPopper size={56} strokeWidth={1.5} color="#d0d0d0" />
                </div>
                <h3 className={styles.emptyTitle}>You've seen everything!</h3>
                <p className={styles.emptyDesc}>
                  Check back later for new listings, or browse in Grid mode.
                </p>
                <div className={styles.emptyActions}>
                  <button
                    className={styles.emptyBtnSecondary}
                    onClick={() => setViewMode("grid")}
                  >
                    Switch to Grid
                  </button>
                  <button
                    className={styles.emptyBtnPrimary}
                    onClick={() => setSwipeDeck([...displayProducts].reverse())}
                  >
                    See again
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.swipeDeck}>
                  {swipeDeck.slice(-3).map((product, i, arr) => (
                    <SwipeCard
                      key={product.id}
                      product={product}
                      isTop={i === arr.length - 1}
                      zIndex={i + 1}
                      onLike={handleSwipeLike}
                      onPass={handleSwipePass}
                      onSave={handleToggleGridSave}
                      currentUserId={currentUserId}
                    />
                  ))}
                </div>
                <p className={styles.swipeCounter}>
                  {swipeDeck.length} item{swipeDeck.length !== 1 ? "s" : ""}{" "}
                  remaining
                </p>
                <p className={styles.swipeHint}>
                  Swipe <span style={{ color: "#4ade80" }}>Right to like</span>{" "}
                  · <span style={{ color: "#f87171" }}>Left to pass</span>
                </p>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
