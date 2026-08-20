import type { LanguageCode, TranslationKey } from '../i18n'

interface PlaceholderScreen {
  path: string
  titleKey: TranslationKey
  /** Short description of what the final screen is expected to contain. */
  planned: Record<LanguageCode, string[]>
}

/**
 * Navigation entries outside the first delivery scope. Each renders a clearly
 * marked prototype screen listing the planned content, so the demo audience
 * sees the full system structure without implying finished functionality.
 */
export const placeholderContent: PlaceholderScreen[] = [
  {
    path: '/tables',
    titleKey: 'nav.tables',
    planned: {
      en: ['Floor plan by area', 'Merge / split tables', 'Reservations timeline', 'Table transfer between waiters'],
      ar: ['مخطط الصالة حسب المنطقة', 'دمج / تقسيم الطاولات', 'جدول الحجوزات', 'نقل الطاولة بين النُدُل'],
      ku: ['پلانا هۆلێ ب ناڤچەیان', 'ئێکخستن / پارڤەکرنا مێزان', 'خشتەیا حەجزکرنان', 'گوهاستنا مێزان د ناڤبەرا گارسۆنان'],
    },
  },
  {
    path: '/orders',
    titleKey: 'nav.orders',
    planned: {
      en: ['Open and closed orders list', 'Order status timeline', 'Refunds and voided items', 'Order search and filters'],
      ar: ['قائمة الطلبات المفتوحة والمغلقة', 'مراحل حالة الطلب', 'المرتجعات والأصناف الملغاة', 'بحث وفلاتر الطلبات'],
      ku: ['لیستا داخوازێن ڤەکری و گرتی', 'قوناغێن رەوشا داخوازێ', 'زڤڕاندن و ژێبرنا خواردنان', 'گەڕیان و پاڵاڤتنا داخوازان'],
    },
  },
  {
    path: '/kitchen',
    titleKey: 'nav.kitchen',
    planned: {
      en: ['Kitchen display board (KDS)', 'Preparation timers', 'Station routing (grill, pizza, drinks)', 'Mark dish ready'],
      ar: ['شاشة عرض المطبخ', 'مؤقتات التحضير', 'توجيه المحطات (شواء، بيتزا، مشروبات)', 'تعليم الطبق كجاهز'],
      ku: ['شاشا چێشتخانێ (KDS)', 'کاتژمێرێن ئامادەکرنێ', 'ئاڕاستەکرنا ستەیشنان (برژاندن، پیتزا، ڤەخوارن)', 'دیارکرنا خواردنا ئامادە'],
    },
  },
  {
    path: '/takeaway',
    titleKey: 'nav.takeaway',
    planned: {
      en: ['Takeaway and delivery queue', 'Customer contact details', 'Driver assignment', 'Pickup notifications'],
      ar: ['طابور الطلبات الخارجية والتوصيل', 'بيانات تواصل الزبون', 'إسناد السائق', 'إشعارات الاستلام'],
      ku: ['ڕیزا داخوازێن دەرڤە و گەهاندنێ', 'زانیارییێن پەیوەندیا کڕیاری', 'دیارکرنا شۆفێری', 'ئاگەهدارییێن وەرگرتنێ'],
    },
  },
  {
    path: '/inventory',
    titleKey: 'nav.inventory',
    planned: {
      en: ['Ingredient stock levels', 'Low stock alerts', 'Suppliers and purchase orders', 'Waste log'],
      ar: ['مستويات مخزون المواد', 'تنبيهات نقص المخزون', 'الموردون وأوامر الشراء', 'سجل الهدر'],
      ku: ['ئاستێن ئەمبارا پێکهاتەیان', 'ئاگەهداریا کێمیا ئەمباری', 'دابینکەر و داخوازێن کڕینێ', 'تۆمارا زیانان'],
    },
  },
  {
    path: '/employees',
    titleKey: 'nav.employees',
    planned: {
      en: ['Staff directory and roles', 'Shifts and attendance', 'Cashier permissions', 'Performance per waiter'],
      ar: ['دليل الموظفين والأدوار', 'الورديات والحضور', 'صلاحيات الكاشير', 'أداء كل نادل'],
      ku: ['لیستا کارمەندان و ڕۆلان', 'شیفت و ئامادەبوون', 'دەستهەلاتێن کاشیەری', 'کارایا هەر گارسۆنەکی'],
    },
  },
  {
    path: '/reports',
    titleKey: 'nav.reports',
    planned: {
      en: ['Daily and monthly sales reports', 'Best selling items', 'Payment method breakdown', 'Export to Excel / PDF'],
      ar: ['تقارير المبيعات اليومية والشهرية', 'الأصناف الأكثر مبيعاً', 'توزيع طرق الدفع', 'تصدير إلى Excel / PDF'],
      ku: ['ڕاپۆرتێن فرۆتنا ڕۆژانە و مانگانە', 'خواردنێن پتر تێن فرۆتن', 'دابەشکرنا ڕێکێن پارەدانێ', 'هەناردەکرن بۆ Excel / PDF'],
    },
  },
]
