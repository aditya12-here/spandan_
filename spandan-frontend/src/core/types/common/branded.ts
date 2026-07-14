export type Iso8601Date = string;

export type Id<TBrand extends string> = string & { readonly __brand: TBrand };

export type BrandedId<TBrand extends string> = Id<TBrand>;

export function asId<TBrand extends string>(value: string): Id<TBrand> {
  return value as Id<TBrand>;
}
