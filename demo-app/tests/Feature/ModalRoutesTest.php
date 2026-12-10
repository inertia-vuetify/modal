<?php

use Inertia\Testing\AssertableInertia as Assert;
use InertiaUI\Modal\Modal;
use InertiaUI\Modal\ModalServiceProvider;

beforeEach(fn () => $this->withoutVite());

test('the home page renders', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page->component('Welcome'));
});

test('a modal route is a modal page over its base route', function () {
    $this->get('/profile')
        ->assertModal('Profile', '/')
        ->assertInertia(fn (Assert $page) => $page->where('name', 'Ada Lovelace'));
});

test('a failed save redirects back to the page beneath the modal with the errors', function () {
    $this->withHeader(Modal::HEADER_BASE_URL, '/')
        ->from('/profile')
        ->put('/profile', ['name' => ''])
        ->assertRedirect(url('/').'/')
        ->assertSessionHasErrors('name');
});

test('a save redirects back and closes the modal', function () {
    $this->from('/')
        ->put('/profile', ['name' => 'Grace Hopper'])
        ->assertRedirect('/')
        ->assertInertiaFlash(ModalServiceProvider::FLASH_CLOSE, 'top');
});
