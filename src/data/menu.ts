import type { LanguageCode } from '../i18n'

/** A short text available in every supported language. */
export type LocalizedText = Record<LanguageCode, string>

export function localized(text: LocalizedText, language: LanguageCode) {
  return text[language] || text.en
}

export interface AddOn {
  id: string
  name: LocalizedText
  /** Extra price in USD (base unit). */
  price: number
}

export interface MenuItem {
  id: string
  categoryId: string
  name: LocalizedText
  description: LocalizedText
  /** Base price in USD; displayed in the active currency. */
  price: number
  /** Emoji stand-in for a real food photo — swap for `imageUrl` when assets exist. */
  emoji: string
  imageUrl?: string
  addOns: AddOn[]
  popular?: boolean
}

export interface Category {
  id: string
  name: LocalizedText
  emoji: string
}

export const categories: Category[] = [
  { id: 'burgers', name: { en: 'Burgers', ar: 'برغر', ku: 'بەرگەر' }, emoji: '🍔' },
  { id: 'pizza', name: { en: 'Pizza', ar: 'بيتزا', ku: 'پیتزا' }, emoji: '🍕' },
  { id: 'chicken', name: { en: 'Chicken', ar: 'دجاج', ku: 'مریشک' }, emoji: '🍗' },
  { id: 'drinks', name: { en: 'Drinks', ar: 'مشروبات', ku: 'ڤەخوارن' }, emoji: '🥤' },
  { id: 'desserts', name: { en: 'Desserts', ar: 'حلويات', ku: 'شیرینی' }, emoji: '🍰' },
]

const cheese: AddOn = { id: 'cheese', name: { en: 'Extra cheese', ar: 'جبنة إضافية', ku: 'پەنیرێ زێدە' }, price: 0.75 }
const bacon: AddOn = { id: 'bacon', name: { en: 'Extra patty', ar: 'قطعة لحم إضافية', ku: 'پارچەیا گۆشتێ زێدە' }, price: 2 }
const spicy: AddOn = { id: 'spicy', name: { en: 'Spicy sauce', ar: 'صلصة حارة', ku: 'سۆسا تیژ' }, price: 0.5 }
const fries: AddOn = { id: 'fries', name: { en: 'Side fries', ar: 'بطاطا مقلية', ku: 'پەتاتەیا سۆرکری' }, price: 1.75 }
const garlic: AddOn = { id: 'garlic', name: { en: 'Garlic dip', ar: 'صلصة ثوم', ku: 'سۆسا سیرێ' }, price: 0.5 }
const ice: AddOn = { id: 'ice', name: { en: 'Extra ice', ar: 'ثلج إضافي', ku: 'سەهۆلا زێدە' }, price: 0 }
const cream: AddOn = { id: 'cream', name: { en: 'Whipped cream', ar: 'كريمة مخفوقة', ku: 'کرێما لێدایی' }, price: 0.75 }

export const menuItems: MenuItem[] = [
  {
    id: 'b1',
    categoryId: 'burgers',
    name: { en: 'Classic Beef Burger', ar: 'برغر لحم كلاسيكي', ku: 'بەرگەرا گۆشتێ کلاسیک' },
    description: { en: 'Beef patty, cheddar, lettuce', ar: 'لحم بقري، شيدر، خس', ku: 'گۆشتێ گا، چێدەر، خەس' },
    price: 7.5,
    emoji: '🍔',
    addOns: [cheese, bacon, spicy, fries],
    popular: true,
  },
  {
    id: 'b2',
    categoryId: 'burgers',
    name: { en: 'Double Cheese Burger', ar: 'برغر دبل تشيز', ku: 'بەرگەرا دووجارە پەنیر' },
    description: { en: 'Two patties, double cheddar', ar: 'قطعتا لحم، جبنة مضاعفة', ku: 'دوو پارچە گۆشت، پەنیرێ دووقات' },
    price: 10.5,
    emoji: '🍔',
    addOns: [cheese, spicy, fries],
  },
  {
    id: 'b3',
    categoryId: 'burgers',
    name: { en: 'Crispy Chicken Burger', ar: 'برغر دجاج مقرمش', ku: 'بەرگەرا مریشکا قرچۆکی' },
    description: { en: 'Fried chicken fillet, mayo', ar: 'فيليه دجاج مقلي، مايونيز', ku: 'فیلێیا مریشکا سۆرکری، مایۆنێز' },
    price: 8,
    emoji: '🍔',
    addOns: [cheese, spicy, fries],
  },
  {
    id: 'b4',
    categoryId: 'burgers',
    name: { en: 'Mushroom Swiss Burger', ar: 'برغر مشروم سويسري', ku: 'بەرگەرا کارگۆک و سویسری' },
    description: { en: 'Sautéed mushrooms, swiss', ar: 'مشروم سوتيه، جبنة سويسرية', ku: 'کارگۆکێن سۆرکری، پەنیرێ سویسری' },
    price: 9.25,
    emoji: '🍔',
    addOns: [cheese, bacon],
  },
  {
    id: 'p1',
    categoryId: 'pizza',
    name: { en: 'Margherita', ar: 'مارغريتا', ku: 'مارگێریتا' },
    description: { en: 'Tomato, mozzarella, basil', ar: 'طماطم، موزاريلا، ريحان', ku: 'تەماتە، مۆزارێلا، ڕەیحان' },
    price: 9,
    emoji: '🍕',
    addOns: [cheese, garlic],
    popular: true,
  },
  {
    id: 'p2',
    categoryId: 'pizza',
    name: { en: 'Pepperoni', ar: 'بيبروني', ku: 'پێپەرۆنی' },
    description: { en: 'Pepperoni, mozzarella', ar: 'بيبروني، موزاريلا', ku: 'پێپەرۆنی، مۆزارێلا' },
    price: 11,
    emoji: '🍕',
    addOns: [cheese, spicy, garlic],
  },
  {
    id: 'p3',
    categoryId: 'pizza',
    name: { en: 'Chicken Ranch', ar: 'دجاج رانش', ku: 'مریشکا ڕانچ' },
    description: { en: 'Grilled chicken, ranch sauce', ar: 'دجاج مشوي، صلصة رانش', ku: 'مریشکا برژاندی، سۆسا ڕانچ' },
    price: 12,
    emoji: '🍕',
    addOns: [cheese, garlic],
  },
  {
    id: 'p4',
    categoryId: 'pizza',
    name: { en: 'Veggie Supreme', ar: 'خضار سوبريم', ku: 'سەوزەیا سوپرێم' },
    description: { en: 'Peppers, olives, corn', ar: 'فلفل، زيتون، ذرة', ku: 'بیبەر، زەیتوون، گەنمەشامی' },
    price: 10,
    emoji: '🍕',
    addOns: [cheese],
  },
  {
    id: 'c1',
    categoryId: 'chicken',
    name: { en: 'Grilled Chicken Plate', ar: 'صحن دجاج مشوي', ku: 'دەفا مریشکا برژاندی' },
    description: { en: 'Half chicken, rice, salad', ar: 'نصف دجاجة، أرز، سلطة', ku: 'نیڤ مریشک، برنج، زەلاتە' },
    price: 12.5,
    emoji: '🍗',
    addOns: [garlic, spicy, fries],
    popular: true,
  },
  {
    id: 'c2',
    categoryId: 'chicken',
    name: { en: 'Chicken Wings (8 pcs)', ar: 'أجنحة دجاج (٨ قطع)', ku: 'باسکێن مریشکێ (٨ پارچە)' },
    description: { en: 'Buffalo or BBQ glaze', ar: 'بافلو أو باربكيو', ku: 'بەفەلۆ یان باربەکیو' },
    price: 8.75,
    emoji: '🍗',
    addOns: [spicy, garlic],
  },
  {
    id: 'c3',
    categoryId: 'chicken',
    name: { en: 'Chicken Shawarma', ar: 'شاورما دجاج', ku: 'شاورمایا مریشکێ' },
    description: { en: 'Wrapped with pickles & garlic', ar: 'ملفوف مع مخلل وثوم', ku: 'ب ترشی و سیرێ پێچایی' },
    price: 5.5,
    emoji: '🌯',
    addOns: [garlic, spicy, fries],
  },
  {
    id: 'c4',
    categoryId: 'chicken',
    name: { en: 'Chicken Tenders', ar: 'أصابع دجاج', ku: 'تیلێن مریشکێ' },
    description: { en: 'Six crispy strips, dip', ar: 'ست قطع مقرمشة مع صلصة', ku: 'شەش پارچەیێن قرچۆکی، سۆس' },
    price: 7.25,
    emoji: '🍗',
    addOns: [spicy, fries],
  },
  {
    id: 'd1',
    categoryId: 'drinks',
    name: { en: 'Soft Drink', ar: 'مشروب غازي', ku: 'ڤەخوارنا گازی' },
    description: { en: 'Cola, orange or lemon', ar: 'كولا، برتقال أو ليمون', ku: 'کۆلا، پرتەقال یان لیمۆ' },
    price: 1.5,
    emoji: '🥤',
    addOns: [ice],
  },
  {
    id: 'd2',
    categoryId: 'drinks',
    name: { en: 'Fresh Orange Juice', ar: 'عصير برتقال طازج', ku: 'ئاڤا پرتەقالا تازە' },
    description: { en: 'Squeezed to order', ar: 'يعصر عند الطلب', ku: 'ل دەمێ داخوازێ دهێتە گوشتن' },
    price: 3.25,
    emoji: '🧃',
    addOns: [ice],
  },
  {
    id: 'd3',
    categoryId: 'drinks',
    name: { en: 'Mint Lemonade', ar: 'ليمون بالنعناع', ku: 'لیمۆ ب پونگ' },
    description: { en: 'Iced, house recipe', ar: 'مثلج، وصفة المطعم', ku: 'ب سەهۆل، ڕێسەتا مالێ' },
    price: 3.5,
    emoji: '🍹',
    addOns: [ice],
  },
  {
    id: 'd4',
    categoryId: 'drinks',
    name: { en: 'Turkish Tea', ar: 'شاي تركي', ku: 'چایا تورکی' },
    description: { en: 'Served hot in a glass', ar: 'يقدم ساخناً في كأس', ku: 'گەرم د پەرداخێ دا' },
    price: 1,
    emoji: '☕',
    addOns: [],
  },
  {
    id: 's1',
    categoryId: 'desserts',
    name: { en: 'Chocolate Cake', ar: 'كيك شوكولاتة', ku: 'کێکا چۆکلێت' },
    description: { en: 'Warm, with fudge sauce', ar: 'دافئ مع صلصة الشوكولاتة', ku: 'گەرم، ب سۆسا چۆکلێت' },
    price: 4.5,
    emoji: '🍰',
    addOns: [cream],
  },
  {
    id: 's2',
    categoryId: 'desserts',
    name: { en: 'Kunafa', ar: 'كنافة', ku: 'کونەفە' },
    description: { en: 'Cheese kunafa with syrup', ar: 'كنافة بالجبن مع القطر', ku: 'کونەفەیا پەنیری ب شەربەت' },
    price: 5,
    emoji: '🍮',
    addOns: [cream],
  },
  {
    id: 's3',
    categoryId: 'desserts',
    name: { en: 'Ice Cream (2 scoops)', ar: 'آيس كريم (كرتان)', ku: 'ئایسکرێم (٢ گۆ)' },
    description: { en: 'Vanilla, chocolate, pistachio', ar: 'فانيلا، شوكولاتة، فستق', ku: 'ڤانیلا، چۆکلێت، فستق' },
    price: 3,
    emoji: '🍨',
    addOns: [cream],
  },
]
