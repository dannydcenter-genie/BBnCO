import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import HotelPMS from '../components/HotelPMS'
import { vi } from 'vitest'

// Ensure localStorage is clean for tests
beforeEach(() => {
  localStorage.clear();
})

test('persists check-in and survives remount', () => {
  const { unmount } = render(<HotelPMS />)

  // Find a room that is available (button contains price text)
  const availableBtn = screen.getAllByText(/\$\d+ \/ night/i)[0]
  expect(availableBtn).toBeInTheDocument()

  // Click the room to open modal
  fireEvent.click(availableBtn.closest('button'))

  // Fill guest name and check in
  const nameInput = screen.getByPlaceholderText(/enter guest full name/i)
  fireEvent.change(nameInput, { target: { value: 'Test Guest' } })

  const confirmBtn = screen.getByText(/Confirm Check-In/i)
  fireEvent.click(confirmBtn)

  // After check-in, storage should contain occupied room
  const raw = localStorage.getItem('nexus_pms_rooms_v1')
  expect(raw).toBeTruthy()
  const rooms = JSON.parse(raw)
  const occupied = rooms.find(r => r.status === 'occupied')
  expect(occupied).toBeTruthy()

  // Unmount and remount; guest should still be visible in the UI
  unmount()
  render(<HotelPMS />)
  const guestName = screen.getByText(/Test Guest/i)
  expect(guestName).toBeInTheDocument()
})

test('reset stored rooms clears localStorage', () => {
  render(<HotelPMS />)
  // Simulate setting an item
  localStorage.setItem('nexus_pms_rooms_v1', JSON.stringify([{ id: '999', status: 'occupied', price: 1 }]))

  // Click Reset Stored Rooms button
  const resetBtn = screen.getByText(/Reset Stored Rooms/i)
  fireEvent.click(resetBtn)

  expect(localStorage.getItem('nexus_pms_rooms_v1')).toBeTruthy()
  const rooms = JSON.parse(localStorage.getItem('nexus_pms_rooms_v1'))
  // After reset, expect rooms array length !== 1 (the test value)
  expect(rooms.length).toBeGreaterThan(1)
})
