import { AppPaths } from '../routing/app-paths';
import { NavigationItem } from './navigation-item';
import { splitNavigationItems } from './navigation-item-split';

const CHATBOT: NavigationItem = { label: 'testar chatbot', icon: 'chat', path: AppPaths.chatbot };
const REGISTER: NavigationItem = {
  label: 'registrar',
  icon: 'person_add',
  path: AppPaths.register,
};
const LOGIN: NavigationItem = {
  label: 'login',
  icon: 'login',
  path: AppPaths.login,
  alwaysVisible: true,
};

describe('splitNavigationItems', () => {
  it('should return empty groups for an empty list', () => {
    expect(splitNavigationItems([])).toEqual({ pinned: [], collapsed: [] });
  });

  it('should collapse every item without alwaysVisible, keeping the order', () => {
    const items: readonly NavigationItem[] = [
      { label: 'início', icon: 'home', path: AppPaths.home },
      { label: 'cadastrar', icon: 'add_business', path: AppPaths.registerBusiness },
    ];
    const split = splitNavigationItems(items);
    expect(split.pinned).toEqual([]);
    expect(split.collapsed).toEqual(items);
  });

  it('should pin only the landing login item', () => {
    const split = splitNavigationItems([CHATBOT, REGISTER, LOGIN]);
    expect(split.pinned).toEqual([LOGIN]);
    expect(split.collapsed).toEqual([CHATBOT, REGISTER]);
  });

  it('should keep every item exactly once across both groups', () => {
    const items = [LOGIN, CHATBOT, REGISTER];
    const { pinned, collapsed } = splitNavigationItems(items);
    const all = [...pinned, ...collapsed];
    expect(all.length).toBe(items.length);
    expect(new Set(all)).toEqual(new Set(items));
  });
});
