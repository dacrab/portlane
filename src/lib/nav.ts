import IconFileTextBold from 'phosphor-icons-svelte/IconFileTextBold.svelte'
import IconFileTextRegular from 'phosphor-icons-svelte/IconFileTextRegular.svelte'
import IconFolderOpenBold from 'phosphor-icons-svelte/IconFolderOpenBold.svelte'
import IconFolderOpenRegular from 'phosphor-icons-svelte/IconFolderOpenRegular.svelte'
import IconGearSixBold from 'phosphor-icons-svelte/IconGearSixBold.svelte'
import IconGearSixRegular from 'phosphor-icons-svelte/IconGearSixRegular.svelte'
import IconSquaresFourBold from 'phosphor-icons-svelte/IconSquaresFourBold.svelte'
import IconSquaresFourRegular from 'phosphor-icons-svelte/IconSquaresFourRegular.svelte'
import IconUsersBold from 'phosphor-icons-svelte/IconUsersBold.svelte'
import IconUsersRegular from 'phosphor-icons-svelte/IconUsersRegular.svelte'

interface NavItem {
	href: string
	label: string
	icon: typeof IconSquaresFourRegular
	iconActive: typeof IconSquaresFourBold
}

export const navItems: NavItem[] = [
	{
		href: '/dashboard',
		label: 'Dashboard',
		icon: IconSquaresFourRegular,
		iconActive: IconSquaresFourBold,
	},
	{
		href: '/dashboard/projects',
		label: 'Projects',
		icon: IconFolderOpenRegular,
		iconActive: IconFolderOpenBold,
	},
	{
		href: '/dashboard/invoices',
		label: 'Invoices',
		icon: IconFileTextRegular,
		iconActive: IconFileTextBold,
	},
	{
		href: '/dashboard/clients',
		label: 'Clients',
		icon: IconUsersRegular,
		iconActive: IconUsersBold,
	},
	{
		href: '/dashboard/settings',
		label: 'Settings',
		icon: IconGearSixRegular,
		iconActive: IconGearSixBold,
	},
]

export function isNavActive(pathname: string, href: string): boolean {
	return (
		pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
	)
}
