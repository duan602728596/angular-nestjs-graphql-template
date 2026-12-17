import type { Mock } from 'vitest'
import type { TProcedure } from '#types/angularTypes'
import { Menu, MenuItem } from '@angular/aria/menu'
import { InteractivityChecker } from '@angular/cdk/a11y'
import { Component } from '@angular/core'
import { type ComponentFixture, TestBed } from '@angular/core/testing'
import { NzButtonModule } from 'ng-zorro-antd/button'
import { NzDropdownModule } from 'ng-zorro-antd/dropdown'
import { NzDropdownMenuFocusDirective } from './nz-dropdown-menu-focus.directive'

@Component({
  imports: [NzDropdownModule, NzButtonModule, Menu, MenuItem, NzDropdownMenuFocusDirective],
  template: `
    <button #trigger="nzDropdown" nz-button nz-dropdown [nzTrigger]="triggerMode" [nzDropdownMenu]="dropdown"
      [nzVisible]="focus.visible()"
      (click)="focus.openOnClick(trigger)"
      (nzVisibleChange)="focus.setVisible($event, trigger)">Open</button>
    <nz-dropdown-menu #dropdown="nzDropdownMenu" #focus="nzDropdownFocus" nzDropdownFocus>
      <ul nz-menu ngMenu [softDisabled]="false">
        <li nz-menu-item ngMenuItem value="disabled" [disabled]="true" [nzDisabled]="true">Disabled</li>
        <li nz-menu-item ngMenuItem value="first">First</li>
        <li nz-menu-item ngMenuItem value="second">Second</li>
      </ul>
    </nz-dropdown-menu>

`,
})
class TestDropdown {
  triggerMode: 'hover' | 'click' = 'hover'
}

describe('dropdownMenuFocusDirective', (): void => {
  let fixture: ComponentFixture<TestDropdown>
  let trigger: HTMLButtonElement

  beforeEach(async (): Promise<void> => {
    TestBed.configureTestingModule({ imports: [TestDropdown] })
    // jsdom has no layout. CDK owns the visibility/layout portion of this check.
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isFocusable')
      .mockImplementation(
        (element: HTMLElement): boolean => element.hasAttribute('tabindex') && !element.hidden)
    fixture = TestBed.createComponent(TestDropdown)
    await fixture.whenStable()
    trigger = fixture.nativeElement.querySelector('button')
  })

  afterEach((): void => {
    fixture.destroy()
    vi.restoreAllMocks()
  })

  async function open(): Promise<HTMLElement[]> {
    trigger.focus()
    trigger.click()
    await vi.waitFor((): void => {
      fixture.detectChanges()
      expect(document.activeElement?.textContent).toBe('First')
    })
    return Array.from(document.querySelectorAll<HTMLElement>('.ant-dropdown [role="menuitem"]'))
  }

  async function expectClosed(): Promise<void> {
    await vi.waitFor((): void => {
      fixture.detectChanges()
      expect(document.querySelector('.ant-dropdown')).toBeNull()
    })
  }

  it('focuses the first enabled item after delayed attachment and again on reopening', async (): Promise<void> => {
    const items: Array<HTMLElement> = await open()
    expect(document.activeElement).toBe(items[1])
    items[2].focus()
    items[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await expectClosed()
    await open()
  })

  it('still opens and closes on hover, and refocuses the first item on click while open', async (): Promise<void> => {
    trigger.dispatchEvent(new MouseEvent('mouseenter'))
    await vi.waitFor((): void => {
      fixture.detectChanges()
      expect(document.activeElement?.textContent).toBe('First')
    })
    const items = document.querySelectorAll<HTMLElement>('.ant-dropdown [role="menuitem"]')
    items[2].focus()
    trigger.click()
    fixture.detectChanges()
    expect(document.activeElement).toBe(items[1])
    trigger.dispatchEvent(new MouseEvent('mouseleave'))
    await expectClosed()
  })

  it('keeps native click mode toggling without reopening on the second click', async (): Promise<void> => {
    fixture.componentInstance.triggerMode = 'click'
    fixture.detectChanges()
    await open()
    trigger.click()
    await expectClosed()
  })

  it('preserves navigation and isolates keyboard events from page shortcuts', async (): Promise<void> => {
    const items: Array<HTMLElement> = await open()
    const pageShortcut: Mock<TProcedure> = vi.fn()
    const types: Array<string> = ['keydown', 'keyup', 'keypress']
    types.forEach((type: string): void => window.addEventListener(type, pageShortcut))
    try {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
      expect(document.activeElement).toBe(items[2])
      fixture.detectChanges()
      expect(document.activeElement).toBe(items[2])
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }))
      expect(document.activeElement).toBe(items[1])
      for (const type of types)
        items[2].dispatchEvent(new KeyboardEvent(type, { key: 'F2', bubbles: true }))
      expect(pageShortcut).not.toHaveBeenCalled()
    } finally {
      types.forEach((type: string): void => window.removeEventListener(type, pageShortcut))
    }
  })

  it('closes on Escape after Aria handles it and restores trigger focus', async (): Promise<void> => {
    const items: Array<HTMLElement> = await open()
    items[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    expect(document.activeElement).toBe(trigger)
    await expectClosed()
  })

  it('closes on Tab without preventing native navigation', async (): Promise<void> => {
    const items: Array<HTMLElement> = await open()
    const event: KeyboardEvent = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    items[1].dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    await expectClosed()
  })

  it('removes event listeners on destruction', async (): Promise<void> => {
    const items: Array<HTMLElement> = await open()
    const menu: HTMLElement = items[1].parentElement!
    fixture.destroy()
    const container: HTMLDivElement = document.createElement('div')
    const listener: Mock<TProcedure> = vi.fn()
    container.append(menu)
    container.addEventListener('keydown', listener)
    items[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true }))
    expect(listener).toHaveBeenCalledOnce()
  })
})
