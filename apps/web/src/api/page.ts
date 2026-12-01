/** Uma página de uma coleção da API. */
export type Page<Item> = {
  items: Item[]
  page: number
  limit: number
  total: number
}
