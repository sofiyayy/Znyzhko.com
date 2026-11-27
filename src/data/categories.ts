import { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'dairy',
    name: 'Молочні продукти',
    description: 'Молоко, кефір, сири, йогурти та масло',
  },
  {
    id: 'meat',
    name: 'М’ясо та ковбаси',
    description: 'Свіже м’ясо, птиця, ковбасні вироби',
  },
  {
    id: 'produce',
    name: 'Овочі та фрукти',
    description: 'Сезонні овочі, зелень та свіжі фрукти',
  },
  {
    id: 'bakery',
    name: 'Хліб та випічка',
    description: 'Щоденний хліб, багети та випічка',
  },
  {
    id: 'drinks',
    name: 'Напої',
    description: 'Вода, соки, чай, кава та безалкогольні напої',
  },
  {
    id: 'sweets',
    name: 'Солодощі',
    description: 'Шоколад, печиво, вафлі та десерти',
  },
  {
    id: 'grocery',
    name: 'Бакалія',
    description: 'Крупи, макарони, олія, соуси та спеції',
  },
  {
    id: 'frozen',
    name: 'Заморожені продукти',
    description: 'Напівфабрикати, овочеві суміші, морозиво',
  },
  {
    id: 'fish',
    name: 'Риба та морепродукти',
    description: 'Охолоджена та заморожена риба, морепродукти',
  },
  {
    id: 'other',
    name: 'Інше',
    description: 'Товари для дому, гігієна та повсякденні дрібниці',
  },
];

export function getCategoryName(categoryId: string): string {
  return CATEGORIES.find((cat) => cat.id === categoryId)?.name ?? 'Інше';
}
