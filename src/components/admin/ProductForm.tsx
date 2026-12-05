import ConfirmButton from "./ConfirmButton";
import ProductImageField from "./ProductImageField";
import { deleteProduct, saveProduct } from "@/app/admin/shop-actions";

export type ProductRow = {
  id: string; name_fr: string; name_en: string | null; description_fr: string | null; description_en: string | null;
  category: string | null; price_xaf: number | null; availability: string; active: boolean; sort_order: number;
  image_url: string | null;
};

const field = "w-full rounded-sm border border-espresso/30 bg-white px-4 py-3 text-base text-espresso focus:border-espresso focus:outline-none focus:ring-2 focus:ring-champagne";
const label = "block text-sm font-semibold text-espresso";
const hint = "mt-1 text-sm text-mocha";

export default function ProductForm({ product, categories }: { product: ProductRow | null; categories: string[] }) {
  return (
    <>
      <form action={saveProduct} className="space-y-7">
        <input type="hidden" name="id" value={product?.id ?? ""} />

        <div>
          <label htmlFor="name_fr" className={label}>Nom en français *</label>
          <input id="name_fr" name="name_fr" required minLength={2} maxLength={120} defaultValue={product?.name_fr ?? ""} className={`${field} mt-2 h-12`} />
        </div>
        <div>
          <label htmlFor="name_en" className={label}>Nom en anglais</label>
          <p className={hint}>Facultatif. S&apos;il est vide, le nom français est utilisé.</p>
          <input id="name_en" name="name_en" maxLength={120} defaultValue={product?.name_en ?? ""} className={`${field} mt-2 h-12`} />
        </div>

        <div>
          <label htmlFor="description_fr" className={label}>Description en français</label>
          <p className={hint}>N&apos;indiquez que des informations confirmées. Pas d&apos;ingrédients ni de promesses de santé non vérifiés.</p>
          <textarea id="description_fr" name="description_fr" rows={4} maxLength={2000} defaultValue={product?.description_fr ?? ""} className={`${field} mt-2`} />
        </div>
        <div>
          <label htmlFor="description_en" className={label}>Description en anglais</label>
          <textarea id="description_en" name="description_en" rows={4} maxLength={2000} defaultValue={product?.description_en ?? ""} className={`${field} mt-2`} />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className={label}>Catégorie</label>
            <input id="category" name="category" list="categories" maxLength={60} defaultValue={product?.category ?? ""} className={`${field} mt-2 h-12`} />
            <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div>
            <label htmlFor="price" className={label}>Prix (FCFA)</label>
            <p className={hint}>Laissez vide si le prix n&apos;est pas confirmé : le site affichera « Prix sur demande ».</p>
            <input id="price" name="price" inputMode="numeric" pattern="[0-9 ]*" defaultValue={product?.price_xaf ?? ""} className={`${field} mt-2 h-12`} />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="availability" className={label}>Disponibilité</label>
            <select id="availability" name="availability" defaultValue={product?.availability ?? "available"} className={`${field} mt-2 h-12`}>
              <option value="available">Disponible</option>
              <option value="on_order">Sur commande</option>
              <option value="sold_out">Épuisé</option>
            </select>
          </div>
          <div>
            <label htmlFor="sort_order" className={label}>Ordre d&apos;affichage</label>
            <p className={hint}>Les plus petits nombres apparaissent en premier.</p>
            <input id="sort_order" name="sort_order" inputMode="numeric" defaultValue={product?.sort_order ?? 0} className={`${field} mt-2 h-12`} />
          </div>
        </div>

        <div>
          <label htmlFor="image" className={label}>Photo du produit</label>
          <p className={hint}>La photo est réduite automatiquement avant l&apos;envoi.</p>
          <div className="mt-2"><ProductImageField currentUrl={product?.image_url ?? null} /></div>
        </div>

        <label className="flex min-h-12 items-center gap-3 text-espresso">
          <input type="checkbox" name="active" defaultChecked={product ? product.active : true} className="h-6 w-6 accent-espresso" />
          <span>
            <span className="block font-semibold">Visible sur le site</span>
            <span className="block text-sm text-mocha">Décochez pour masquer le produit sans le supprimer.</span>
          </span>
        </label>

        <button type="submit" className="inline-flex h-13 w-full items-center justify-center rounded-full bg-espresso px-10 font-semibold text-ivory hover:bg-chocolate sm:w-auto">
          {product ? "Enregistrer" : "Ajouter le produit"}
        </button>
      </form>

      {product && (
        <form action={deleteProduct} className="mt-12 border-t border-champagne/40 pt-8">
          <input type="hidden" name="id" value={product.id} />
          <p className="text-sm text-mocha">Supprimer retire définitivement le produit. Les commandes déjà reçues gardent son nom et son prix.</p>
          <ConfirmButton message="Supprimer ce produit définitivement ?" className="mt-3 inline-flex h-12 items-center rounded-full border border-red-800 px-6 font-semibold text-red-900 hover:bg-red-800 hover:text-white">
            Supprimer ce produit
          </ConfirmButton>
        </form>
      )}
    </>
  );
}
