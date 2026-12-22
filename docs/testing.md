# Testing

The Inertia Modal Laravel package adds assertions to Laravel's HTTP tests, so you may check that a route responds with a modal, and that a form closes it. For browser tests, this page lists the selectors of the Vuetify markup.

## Asserting Modal Responses

The `assertModal` method asserts that the response is a modal, rendered with `Inertia::modal`. You may pass the component name to check it as well:

```php
use App\Models\User;

test('the edit form opens in a modal', function () {
    $user = User::factory()->create();

    $this->get(route('users.edit', $user))
        ->assertModal('Users/Edit');
});
```

With PHPUnit, the same test is a method of your test case:

```php
use App\Models\User;
use Tests\TestCase;

class EditUserTest extends TestCase
{
    public function test_the_edit_form_opens_in_a_modal(): void
    {
        $user = User::factory()->create();

        $this->get(route('users.edit', $user))
            ->assertModal('Users/Edit');
    }
}
```

To check the [base URL](base-route-url.md) as well, pass it as the second argument. A test request is a direct visit, so the base URL is the one from `baseRoute` or `baseUrl`. For a URL on your app's own origin, the modal holds the path with its query string, so pass the path instead of the full URL, such as `route('users.index', absolute: false)` instead of `route('users.index')`:

```php
// $user is a User the test created...

$this->get(route('users.edit', $user))
    ->assertModal('Users/Edit', '/users');
```

To assert that the modal has no base URL, pass `null`:

```php
$this->get(route('roles.create'))
    ->assertModal('Roles/Create', null);
```

The `assertModal` method returns the response, so you may chain Inertia's `assertInertia` method to check the modal's props:

```php
use Inertia\Testing\AssertableInertia as Assert;

// $user is a User the test created...

$this->get(route('users.edit', $user))
    ->assertModal('Users/Edit', '/users')
    ->assertInertia(fn (Assert $page) => $page
        ->where('user.id', $user->id)
        ->has('roles')
    );
```

## Asserting Closed Modals

The [`closeModal`](close-modal.md#closing-from-the-server) method sends its instruction to the browser as Inertia flash data. To assert that a response closes the modal, you may use Inertia's `assertInertiaFlash` method with the `ModalServiceProvider::FLASH_CLOSE` key. Its value is `top` for the top modal and `all` for every modal:

```php
use InertiaUI\Modal\ModalServiceProvider;

$this->post(route('roles.store'), ['name' => 'Editor'])
    ->assertRedirect()
    ->assertInertiaFlash(ModalServiceProvider::FLASH_CLOSE, 'top');
```

To close more than one [level](close-modal.md#closing-from-the-server), or with a [`result`](close-modal.md#returning-a-result), the value is an array instead. It holds the number of `levels` to close, or `'all' => true` for every modal, and the `result` when there is one. To assert a single part of the instruction, such as the result, you may use dot notation:

```php
use App\Models\Role;
use InertiaUI\Modal\ModalServiceProvider;

$this->post(route('roles.store'), ['name' => 'Editor'])
    ->assertInertiaFlash(ModalServiceProvider::FLASH_CLOSE.'.levels', 1)
    ->assertInertiaFlash(ModalServiceProvider::FLASH_CLOSE.'.result.id', Role::firstWhere('name', 'Editor')->id);
```

## Testing Requests From a Modal

While modals are open, the browser sends the path of the page beneath them in the `X-InertiaUI-Modal-Base-Url` header, so [redirects back](base-route-url.md#redirecting-back) return to that page instead of to the modal URL in the address bar. To test a form in a modal the same way, send the header with the `Modal::HEADER_BASE_URL` constant. Pass a path, as the browser does: a full URL on another origin than the test request is ignored:

```php
use InertiaUI\Modal\Modal;

$this->withHeader(Modal::HEADER_BASE_URL, '/roles')
    ->from('/roles/create')
    ->post(route('roles.store'), ['name' => ''])
    ->assertRedirect('/roles');
```

## Browser Testing

Browser tests, such as ones written with [Pest's browser testing](https://pestphp.com/docs/browser-testing) or Playwright, need to wait until a modal has opened before they interact with it. The selectors of the `PestModalHelpers` class of the Laravel package match the markup of the original package, not the Vuetify markup, so use the following selectors instead. The number is the modal's position in the stack, starting at `0` for the bottom modal:

| Selects | Selector |
| --- | --- |
| The dialog, Vuetify's overlay element | `.v-overlay[data-inertiaui-modal-index="0"]` |
| The card, once its enter animation has finished | `.v-overlay[data-inertiaui-modal-index="0"] [data-inertiaui-modal-entered="true"]` |
| The close button | `.v-overlay[data-inertiaui-modal-index="0"] .im-close-button` |
| The card of a modal | `.v-overlay[data-inertiaui-modal-index="0"] .im-modal-content` |
| The card of a slideover | `.v-overlay[data-inertiaui-modal-index="0"] .im-slideover-content` |

```php
it('edits a user in a modal', function () {
    $dialog = '.v-overlay[data-inertiaui-modal-index="0"]';

    visit('/users')
        ->click('Edit')
        ->assertPresent($dialog.' [data-inertiaui-modal-entered="true"]')
        ->assertSeeIn($dialog.' .im-modal-content', 'Edit User')
        ->click($dialog.' .im-close-button')
        ->assertNotPresent($dialog);
});
```

A modal stacked on top of it has position `1`, so `.v-overlay[data-inertiaui-modal-index="1"]` selects the second modal. See [Available Classes](styling.md#available-classes) for the other class names. A local modal with [`keep-mounted`](local-modals.md#keeping-a-local-modal-mounted) stays in the page while it's closed, so check its `aria-hidden` attribute instead of its presence.
