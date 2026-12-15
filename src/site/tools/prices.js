export const todayWib = (now = Date.now()) =>
  new Date(now + 7 * 3600000).toISOString().slice(0, 10);
export function mergePrices(products, feeds, day = todayWib()) {
  const result = {};
  for (const { code, id } of products) {
    const matches = ["shopee", "tiktok"].map((platform) => {
      const feed = feeds[platform];
      if (
        !feed ||
        feed.platform !== platform ||
        feed.date !== day ||
        !Array.isArray(feed.items)
      )
        return;
      const rows = feed.items.filter(
        (item) =>
          item?.model === code &&
          item.variant === "standard" &&
          item.quantity === 1,
      );
      if (rows.length !== 1) return;
      const row = rows[0];
      if (
        !row.sku ||
        typeof row.sku !== "string" ||
        row.currency !== "IDR" ||
        row.priceType !== "public-current" ||
        row.available !== true ||
        !Number.isSafeInteger(row.amount) ||
        row.amount <= 0 ||
        row.amount > 1e12
      )
        return;
      return row.amount;
    });
    if (matches.every(Boolean))
      result[id] = {
        date: day,
        amount: Math.round((matches[0] + matches[1]) / 2),
      };
  }
  return result;
}
export function priceText(price, T) {
  return price?.date === todayWib()
    ? T("单台参考价", "Reference price per unit", "Harga referensi per unit") +
        " · Rp " +
        price.amount.toLocaleString("id-ID") +
        " · " +
        price.date
    : "";
}
