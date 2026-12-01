// These two models share the same commercial format and water inlet options.
export function isEs48(id: string) {
  return id === "es48a" || id === "es48b";
}

export function cabinetWidth(dimensions: string) {
  return Number(dimensions.split("*")[0]);
}
