export type ValueObject<T> = T & { readonly __valueObject: true };

export type Entity<T> = T & { readonly __entity: true };

export type Aggregate<T> = T & { readonly __aggregate: true };
