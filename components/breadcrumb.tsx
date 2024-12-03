'use client'

import React, { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import {
    Breadcrumb as BreadcrumbRoot,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

interface BreadcrumbProps {
    dynamicBreadcrumbs?: { [key: string]: string }; // Optional prop for dynamic breadcrumb names
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ dynamicBreadcrumbs }) => {
    const paths = usePathname()
    const pathNames = paths.split('/').filter(path => path)

    return (
        <BreadcrumbRoot className='my-4'>
            <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href={'/'}>Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                {
                    pathNames.map((link, index) => {
                        let href = `/${pathNames.slice(0, index + 1).join('/')}`
                        let itemLink = dynamicBreadcrumbs && dynamicBreadcrumbs[link] ? dynamicBreadcrumbs[link] : link[0].toUpperCase() + link.slice(1, link.length);
                        const isLast = index === pathNames.length - 1
                        return (
                            <React.Fragment key={index}>
                                <BreadcrumbItem>
                                    <BreadcrumbLink href={href}>{itemLink}</BreadcrumbLink>
                                </BreadcrumbItem>
                                {!isLast && <BreadcrumbSeparator />}
                            </React.Fragment>
                        )
                    })
                }
            </BreadcrumbList>
        </BreadcrumbRoot>
    )
}

export default Breadcrumb