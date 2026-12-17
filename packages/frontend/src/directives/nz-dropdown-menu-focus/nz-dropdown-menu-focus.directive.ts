import type { NzDropdownDirective } from 'ng-zorro-antd/dropdown'
import { Menu } from '@angular/aria/menu'
import { InteractivityChecker } from '@angular/cdk/a11y'
import {
  afterEveryRender, contentChild, DestroyRef, Directive, ElementRef, inject, Signal, signal, type WritableSignal,
} from '@angular/core'
import { NzMenuDirective } from 'ng-zorro-antd/menu'

/**
 * 扩展nz-dropdown-menu的交互，解决nz-dropdown-menu下的menu无法通过自动聚焦的问题
 * 使用：
 * <button
 *   #triggerButton="nzDropdown"
 *   nz-dropdown
 *   [nzDropdownMenu]="menu"
 *   [nzVisible]="focus.visible()"
 *   (nzVisibleChange)="focus.setVisible($event, triggerButton)"
 *   (click)="focus.openOnClick(triggerButton)"
 * ></button>
 *
 * <nz-dropdown-menu #menu="nzDropdownMenu" #focus="nzDropdownFocus" nzDropdownFocus>
 *   <ul
 *     nz-menu
 *     ngMenu
 *     class="[&_[role=menuitem]:focus]:bg-gray-100 [&_[role=menuitem]:focus]:outline-none
 *       **:data-[active=true]:bg-gray-100"
 *   >
 *     <li nz-menu-item ngMenuItem value="1">1</li>
 *     <li nz-menu-item ngMenuItem value="2">2</li>
 *   </ul>
 * </nz-dropdown-menu>
 */
@Directive({
  selector: 'nz-dropdown-menu[nzDropdownFocus]',
  exportAs: 'nzDropdownFocus',
})
export class NzDropdownMenuFocusDirective {
  private destroyRef: DestroyRef = inject<DestroyRef>(DestroyRef)
  private readonly checker: InteractivityChecker = inject(InteractivityChecker)

  readonly visible: WritableSignal<boolean> = signal(false)

  private readonly ariaMenu: Signal<ElementRef<HTMLElement> | undefined>
    = contentChild(Menu, { read: ElementRef<HTMLElement> })

  private readonly nzMenu: Signal<ElementRef<HTMLElement> | undefined>
    = contentChild(NzMenuDirective, { read: ElementRef<HTMLElement> })

  private menu?: HTMLElement
  private trigger?: HTMLElement
  private pendingFocus: boolean = false

  constructor() {
    // NZ emits visibility before attaching its delayed overlay. Wait for actual DOM.
    afterEveryRender((): void => {
      if (!this.visible()) {
        this.detach()
        return
      }

      const menu: HTMLElement | undefined = (this.ariaMenu() ?? this.nzMenu())?.nativeElement
      if (!menu?.isConnected)
        return

      if (this.menu !== menu) {
        this.detach()
        this.menu = menu
        for (const type of ['keydown', 'keyup', 'keypress'])
          menu.addEventListener(type, this.handleKeyboard)
      }

      if (this.pendingFocus) {
        const first: HTMLElement | undefined = Array.from(menu.querySelectorAll<HTMLElement>(
          '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]',
        )).find((item: HTMLElement): boolean =>
          item.closest('[role="menu"]') === menu
          && !item.closest('[aria-disabled="true"], [disabled], [inert], .ant-dropdown-menu-item-disabled')
          && this.checker.isFocusable(item),
        )

        if (first) {
          first.focus({ preventScroll: true })
          this.pendingFocus = first.ownerDocument.activeElement !== first
        }
      }
    })

    this.destroyRef.onDestroy((): void => this.detach())
  }

  setVisible(visible: boolean, trigger: NzDropdownDirective): void {
    this.visible.set(visible)
    this.trigger = trigger.elementRef.nativeElement
    this.pendingFocus = visible
    !visible && this.detach()
  }

  /** Hover 模式也允许点击展开；click 模式仍由 ZORRO 负责切换。 */
  openOnClick(trigger: NzDropdownDirective): void {
    if (!trigger.nzDisabled && trigger.nzTrigger === 'hover')
      this.setVisible(true, trigger)
  }

  private readonly handleKeyboard: (event: Event) => void = (event: Event): void => {
    // Bubble phase preserves Aria navigation, typeahead and item handlers.
    event.stopPropagation()

    if (event.type !== 'keydown')
      return

    const key: string = (event as KeyboardEvent).key
    if (key === 'Escape') {
      // Aria may already have prevented default without closing the NZ overlay.
      event.preventDefault()
      this.visible.set(false)
      this.pendingFocus = false
      if (this.trigger?.isConnected)
        this.trigger.focus({ preventScroll: true })
    } else if (key === 'Tab') {
      this.visible.set(false)
      this.pendingFocus = false
    }
  }

  private detach(): void {
    for (const type of ['keydown', 'keyup', 'keypress'])
      this.menu?.removeEventListener(type, this.handleKeyboard)
    this.menu = undefined
  }
}
