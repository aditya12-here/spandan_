export type Dictionary<K extends string | number | symbol, V> = Record<K, V>;

export type ReadonlyDictionary<K extends string | number | symbol, V> = Readonly<Record<K, V>>;
