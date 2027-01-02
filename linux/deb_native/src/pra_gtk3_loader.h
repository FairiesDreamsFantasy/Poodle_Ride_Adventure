/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Dynamic Runtime Loader for Native GTK3 + ATK + Cairo
 * Version 0.9.9.9.3
 *
 * Binds libgtk-3.so.0, libgdk-3.so.0, libgobject-2.0.so.0, libglib-2.0.so.0,
 * libatk-1.0.so.0, and libcairo.so.2 at runtime via dlopen/dlsym so the same
 * pure C++17 source compiles cleanly for x86_64 and arm64 across Debian 12/13,
 * Linux Mint 21/22 MATE/Cinnamon/XFCE, LMDE 6/7, and Raspberry Pi OS without
 * t64/multiarch link conflicts — with ZERO HTML, ZERO JavaScript, ZERO CSS.
 */
#ifndef PRA_GTK3_LOADER_H
#define PRA_GTK3_LOADER_H

#include <cstdint>
#include <dlfcn.h>

namespace pra_gtk {

using gboolean = int;
using gint = int;
using guint = unsigned int;
using gulong = unsigned long;
using gpointer = void *;
using GCallback = void (*)();
using GSourceFunc = gboolean (*)(gpointer);

using GtkWidget = void;
using GtkContainer = void;
using GtkWindow = void;
using GtkBox = void;
using GtkStack = void;
using GtkNotebook = void;
using GtkLabel = void;
using GtkTextView = void;
using GtkTextBuffer = void;
using GtkScrolledWindow = void;
using GtkMenuBar = void;
using GtkMenu = void;
using GtkMenuItem = void;
using GtkDialog = void;
using GtkRadioButton = void;
using GtkButton = void;
using GtkDrawingArea = void;
using GtkAdjustment = void;
using GSList = void;
using AtkObject = void;
using cairo_t = void;
using cairo_surface_t = void;

/* Exact GTK 3.24 LP64 GdkEventKey layout (verified identical on x86_64 & aarch64) */
struct GdkEventKey {
  int type;
  void *window;
  int8_t send_event;
  uint32_t time;
  uint32_t state;
  uint32_t keyval;
  int length;
  char *string;
  uint16_t hardware_keycode;
  uint8_t group;
  uint32_t is_modifier;
};

struct GtkAllocation {
  int x;
  int y;
  int width;
  int height;
};

/* GDK Modifier Masks */
constexpr guint kGdkShiftMask   = (1U << 0);
constexpr guint kGdkControlMask = (1U << 2);
constexpr guint kGdkMod1Mask    = (1U << 3);

/* GDK Keyvals (X11 Keysyms) */
constexpr guint kKeyEscape    = 0xff1bU;
constexpr guint kKeyReturn    = 0xff0dU;
constexpr guint kKeyKpEnter   = 0xff8dU;
constexpr guint kKeyTab       = 0xff09U;
constexpr guint kKeySpace     = 0x0020U;
constexpr guint kKeyLeft      = 0xff51U;
constexpr guint kKeyUp        = 0xff52U;
constexpr guint kKeyRight     = 0xff53U;
constexpr guint kKeyDown      = 0xff54U;
constexpr guint kKeyInsert    = 0xff63U;
constexpr guint kKeyKpInsert  = 0xff9eU;
constexpr guint kKeyF1        = 0xffbeU;
constexpr guint kKeyF10       = 0xffc7U;
constexpr guint kKeyF11       = 0xffc8U;
constexpr guint kKeyKp1       = 0xffb1U;
constexpr guint kKeyKp2       = 0xffb2U;
constexpr guint kKeyKp3       = 0xffb3U;
constexpr guint kKeyKp4       = 0xffb4U;
constexpr guint kKeyKp6       = 0xffb6U;
constexpr guint kKeyKp7       = 0xffb7U;
constexpr guint kKeyKp8       = 0xffb8U;
constexpr guint kKeyKp9       = 0xffb9U;

/* GTK Enums */
constexpr int kGtkWindowToplevel = 0;
constexpr int kGtkOrientHoriz    = 0;
constexpr int kGtkOrientVert     = 1;
constexpr int kGtkPolicyNever    = 2;
constexpr int kGtkPolicyAuto     = 1;
constexpr int kGtkWrapWord       = 2;
constexpr int kGtkJustifyLeft    = 0;
constexpr int kGtkJustifyCenter  = 2;
constexpr int kGtkDialogModal    = 1;
constexpr int kGtkResponseClose  = -7;
constexpr int kCairoFormatRgb24  = 1;

/* ATK Roles (atk/atkobject.h) */
constexpr int kAtkRoleAlert         = 2;
constexpr int kAtkRoleCanvas        = 6;
constexpr int kAtkRoleDialog        = 16;
constexpr int kAtkRoleLabel         = 28;
constexpr int kAtkRoleMenuBar       = 33;
constexpr int kAtkRolePageTab       = 36;
constexpr int kAtkRolePanel         = 38;
constexpr int kAtkRolePushButton    = 42;
constexpr int kAtkRoleRadioButton   = 43;
constexpr int kAtkRoleStatusBar     = 53;
constexpr int kAtkRoleDocumentFrame = 80;
constexpr int kAtkRoleHeading       = 81;

struct GtkApi {
  void *h_gtk = nullptr;
  void *h_gobj = nullptr;
  void *h_glib = nullptr;
  void *h_atk = nullptr;
  void *h_cairo = nullptr;

  /* GTK Core & Loop */
  gboolean (*gtk_init_check)(int *argc, char ***argv) = nullptr;
  void (*gtk_main)(void) = nullptr;
  void (*gtk_main_quit)(void) = nullptr;
  gboolean (*gtk_events_pending)(void) = nullptr;
  gboolean (*gtk_main_iteration_do)(gboolean blocking) = nullptr;

  /* Window & Containers */
  GtkWidget *(*gtk_window_new)(int type) = nullptr;
  void (*gtk_window_set_title)(GtkWindow *, const char *) = nullptr;
  void (*gtk_window_set_default_size)(GtkWindow *, gint, gint) = nullptr;
  void (*gtk_window_maximize)(GtkWindow *) = nullptr;
  void (*gtk_window_set_transient_for)(GtkWindow *, GtkWindow *) = nullptr;
  void (*gtk_window_set_modal)(GtkWindow *, gboolean) = nullptr;
  void (*gtk_window_set_destroy_with_parent)(GtkWindow *, gboolean) = nullptr;

  GtkWidget *(*gtk_box_new)(int orientation, gint spacing) = nullptr;
  void (*gtk_box_pack_start)(GtkBox *, GtkWidget *, gboolean expand, gboolean fill, guint padding) = nullptr;
  void (*gtk_container_add)(GtkContainer *, GtkWidget *) = nullptr;
  void (*gtk_container_set_border_width)(GtkContainer *, guint) = nullptr;

  GtkWidget *(*gtk_stack_new)(void) = nullptr;
  void (*gtk_stack_add_named)(GtkStack *, GtkWidget *, const char *name) = nullptr;
  void (*gtk_stack_set_visible_child_name)(GtkStack *, const char *name) = nullptr;
  const char *(*gtk_stack_get_visible_child_name)(GtkStack *) = nullptr;

  GtkWidget *(*gtk_notebook_new)(void) = nullptr;
  gint (*gtk_notebook_append_page)(GtkNotebook *, GtkWidget *child, GtkWidget *tab_label) = nullptr;
  gint (*gtk_notebook_get_current_page)(GtkNotebook *) = nullptr;
  void (*gtk_notebook_set_current_page)(GtkNotebook *, gint page_num) = nullptr;

  GtkWidget *(*gtk_scrolled_window_new)(GtkAdjustment *, GtkAdjustment *) = nullptr;
  void (*gtk_scrolled_window_set_policy)(GtkScrolledWindow *, int hpol, int vpol) = nullptr;

  /* Labels, Read-Only Caret TextView & Buttons */
  GtkWidget *(*gtk_label_new)(const char *text) = nullptr;
  void (*gtk_label_set_text)(GtkLabel *, const char *text) = nullptr;
  void (*gtk_label_set_markup)(GtkLabel *, const char *markup) = nullptr;
  void (*gtk_label_set_line_wrap)(GtkLabel *, gboolean) = nullptr;
  void (*gtk_label_set_selectable)(GtkLabel *, gboolean) = nullptr;
  void (*gtk_label_set_xalign)(GtkLabel *, float) = nullptr;

  GtkWidget *(*gtk_text_view_new)(void) = nullptr;
  GtkTextBuffer *(*gtk_text_view_get_buffer)(GtkTextView *) = nullptr;
  void (*gtk_text_view_set_editable)(GtkTextView *, gboolean) = nullptr;
  void (*gtk_text_view_set_cursor_visible)(GtkTextView *, gboolean) = nullptr;
  void (*gtk_text_view_set_wrap_mode)(GtkTextView *, int) = nullptr;
  void (*gtk_text_buffer_set_text)(GtkTextBuffer *, const char *text, gint len) = nullptr;

  GtkWidget *(*gtk_button_new_with_label)(const char *label) = nullptr;
  GtkWidget *(*gtk_radio_button_new_with_label)(GSList *group, const char *label) = nullptr;
  GtkWidget *(*gtk_radio_button_new_with_label_from_widget)(GtkRadioButton *member, const char *label) = nullptr;
  gboolean (*gtk_toggle_button_get_active)(void *toggle) = nullptr;
  void (*gtk_toggle_button_set_active)(void *toggle, gboolean active) = nullptr;
  GtkWidget *(*gtk_separator_new)(int orientation) = nullptr;

  /* Native Menu Bar & Menus */
  GtkWidget *(*gtk_menu_bar_new)(void) = nullptr;
  GtkWidget *(*gtk_menu_new)(void) = nullptr;
  GtkWidget *(*gtk_menu_item_new_with_label)(const char *label) = nullptr;
  void (*gtk_menu_item_set_submenu)(GtkMenuItem *, GtkWidget *submenu) = nullptr;
  void (*gtk_menu_shell_append)(void *menu_shell, GtkWidget *child) = nullptr;
  void (*gtk_menu_shell_select_first)(void *menu_shell, gboolean search_sensitive) = nullptr;

  /* Native Accessible Dialogs */
  GtkWidget *(*gtk_dialog_new_with_buttons)(const char *title, GtkWindow *parent, int flags,
                                            const char *first_btn_text, ...) = nullptr;
  GtkWidget *(*gtk_dialog_get_content_area)(GtkDialog *) = nullptr;
  gint (*gtk_dialog_run)(GtkDialog *) = nullptr;

  /* Drawing Area & Widget Helpers */
  GtkWidget *(*gtk_drawing_area_new)(void) = nullptr;
  void (*gtk_widget_set_size_request)(GtkWidget *, gint w, gint h) = nullptr;
  void (*gtk_widget_set_can_focus)(GtkWidget *, gboolean) = nullptr;
  void (*gtk_widget_grab_focus)(GtkWidget *) = nullptr;
  void (*gtk_widget_show_all)(GtkWidget *) = nullptr;
  void (*gtk_widget_show)(GtkWidget *) = nullptr;
  void (*gtk_widget_hide)(GtkWidget *) = nullptr;
  gboolean (*gtk_widget_get_visible)(GtkWidget *) = nullptr;
  void (*gtk_widget_destroy)(GtkWidget *) = nullptr;
  void (*gtk_widget_queue_draw)(GtkWidget *) = nullptr;
  void (*gtk_widget_add_events)(GtkWidget *, gint events) = nullptr;
  void (*gtk_widget_get_allocation)(GtkWidget *, GtkAllocation *) = nullptr;
  int (*gtk_widget_get_allocated_width)(GtkWidget *) = nullptr;
  int (*gtk_widget_get_allocated_height)(GtkWidget *) = nullptr;
  void (*gtk_widget_set_margin_top)(GtkWidget *, gint) = nullptr;
  void (*gtk_widget_set_margin_bottom)(GtkWidget *, gint) = nullptr;
  void (*gtk_widget_set_margin_start)(GtkWidget *, gint) = nullptr;
  void (*gtk_widget_set_margin_end)(GtkWidget *, gint) = nullptr;
  AtkObject *(*gtk_widget_get_accessible)(GtkWidget *) = nullptr;

  /* GObject & GLib */
  gulong (*g_signal_connect_data)(gpointer instance, const char *detailed_signal,
                                  GCallback c_handler, gpointer data,
                                  void *destroy_data, int connect_flags) = nullptr;
  guint (*g_timeout_add)(guint interval_ms, GSourceFunc fn, gpointer data) = nullptr;

  /* ATK (AT-SPI2 Orca Screen-Reader Interface) */
  void (*atk_object_set_name)(AtkObject *, const char *) = nullptr;
  void (*atk_object_set_description)(AtkObject *, const char *) = nullptr;
  void (*atk_object_set_role)(AtkObject *, int role) = nullptr;
  const char *(*atk_object_get_name)(AtkObject *) = nullptr;
  int (*atk_object_get_role)(AtkObject *) = nullptr;

  /* Cairo (2D Accelerated Surface Blitting) */
  cairo_surface_t *(*cairo_image_surface_create_for_data)(unsigned char *data, int format,
                                                          int width, int height, int stride) = nullptr;
  void (*cairo_set_source_surface)(cairo_t *, cairo_surface_t *, double x, double y) = nullptr;
  void (*cairo_scale)(cairo_t *, double sx, double sy) = nullptr;
  void (*cairo_paint)(cairo_t *) = nullptr;
  void (*cairo_surface_destroy)(cairo_surface_t *) = nullptr;

  template <typename T>
  static bool load_sym(void *handle, const char *name, T &fn) {
    fn = reinterpret_cast<T>(dlsym(handle, name));
    return fn != nullptr;
  }

  bool load() {
    h_gtk   = dlopen("libgtk-3.so.0", RTLD_LAZY | RTLD_GLOBAL);
    h_gobj  = dlopen("libgobject-2.0.so.0", RTLD_LAZY | RTLD_GLOBAL);
    h_glib  = dlopen("libglib-2.0.so.0", RTLD_LAZY | RTLD_GLOBAL);
    h_atk   = dlopen("libatk-1.0.so.0", RTLD_LAZY | RTLD_GLOBAL);
    h_cairo = dlopen("libcairo.so.2", RTLD_LAZY | RTLD_GLOBAL);
    if (!h_gtk || !h_gobj || !h_glib || !h_atk || !h_cairo) {
      return false;
    }

    bool ok = true;
    ok &= load_sym(h_gtk, "gtk_init_check", gtk_init_check);
    ok &= load_sym(h_gtk, "gtk_main", gtk_main);
    ok &= load_sym(h_gtk, "gtk_main_quit", gtk_main_quit);
    ok &= load_sym(h_gtk, "gtk_events_pending", gtk_events_pending);
    ok &= load_sym(h_gtk, "gtk_main_iteration_do", gtk_main_iteration_do);

    ok &= load_sym(h_gtk, "gtk_window_new", gtk_window_new);
    ok &= load_sym(h_gtk, "gtk_window_set_title", gtk_window_set_title);
    ok &= load_sym(h_gtk, "gtk_window_set_default_size", gtk_window_set_default_size);
    ok &= load_sym(h_gtk, "gtk_window_maximize", gtk_window_maximize);
    ok &= load_sym(h_gtk, "gtk_window_set_transient_for", gtk_window_set_transient_for);
    ok &= load_sym(h_gtk, "gtk_window_set_modal", gtk_window_set_modal);
    ok &= load_sym(h_gtk, "gtk_window_set_destroy_with_parent", gtk_window_set_destroy_with_parent);

    ok &= load_sym(h_gtk, "gtk_box_new", gtk_box_new);
    ok &= load_sym(h_gtk, "gtk_box_pack_start", gtk_box_pack_start);
    ok &= load_sym(h_gtk, "gtk_container_add", gtk_container_add);
    ok &= load_sym(h_gtk, "gtk_container_set_border_width", gtk_container_set_border_width);

    ok &= load_sym(h_gtk, "gtk_stack_new", gtk_stack_new);
    ok &= load_sym(h_gtk, "gtk_stack_add_named", gtk_stack_add_named);
    ok &= load_sym(h_gtk, "gtk_stack_set_visible_child_name", gtk_stack_set_visible_child_name);
    ok &= load_sym(h_gtk, "gtk_stack_get_visible_child_name", gtk_stack_get_visible_child_name);

    ok &= load_sym(h_gtk, "gtk_notebook_new", gtk_notebook_new);
    ok &= load_sym(h_gtk, "gtk_notebook_append_page", gtk_notebook_append_page);
    ok &= load_sym(h_gtk, "gtk_notebook_get_current_page", gtk_notebook_get_current_page);
    ok &= load_sym(h_gtk, "gtk_notebook_set_current_page", gtk_notebook_set_current_page);

    ok &= load_sym(h_gtk, "gtk_scrolled_window_new", gtk_scrolled_window_new);
    ok &= load_sym(h_gtk, "gtk_scrolled_window_set_policy", gtk_scrolled_window_set_policy);

    ok &= load_sym(h_gtk, "gtk_label_new", gtk_label_new);
    ok &= load_sym(h_gtk, "gtk_label_set_text", gtk_label_set_text);
    ok &= load_sym(h_gtk, "gtk_label_set_markup", gtk_label_set_markup);
    ok &= load_sym(h_gtk, "gtk_label_set_line_wrap", gtk_label_set_line_wrap);
    ok &= load_sym(h_gtk, "gtk_label_set_selectable", gtk_label_set_selectable);
    ok &= load_sym(h_gtk, "gtk_label_set_xalign", gtk_label_set_xalign);

    ok &= load_sym(h_gtk, "gtk_text_view_new", gtk_text_view_new);
    ok &= load_sym(h_gtk, "gtk_text_view_get_buffer", gtk_text_view_get_buffer);
    ok &= load_sym(h_gtk, "gtk_text_view_set_editable", gtk_text_view_set_editable);
    ok &= load_sym(h_gtk, "gtk_text_view_set_cursor_visible", gtk_text_view_set_cursor_visible);
    ok &= load_sym(h_gtk, "gtk_text_view_set_wrap_mode", gtk_text_view_set_wrap_mode);
    ok &= load_sym(h_gtk, "gtk_text_buffer_set_text", gtk_text_buffer_set_text);

    ok &= load_sym(h_gtk, "gtk_button_new_with_label", gtk_button_new_with_label);
    ok &= load_sym(h_gtk, "gtk_radio_button_new_with_label", gtk_radio_button_new_with_label);
    ok &= load_sym(h_gtk, "gtk_radio_button_new_with_label_from_widget", gtk_radio_button_new_with_label_from_widget);
    ok &= load_sym(h_gtk, "gtk_toggle_button_get_active", gtk_toggle_button_get_active);
    ok &= load_sym(h_gtk, "gtk_toggle_button_set_active", gtk_toggle_button_set_active);
    ok &= load_sym(h_gtk, "gtk_separator_new", gtk_separator_new);

    ok &= load_sym(h_gtk, "gtk_menu_bar_new", gtk_menu_bar_new);
    ok &= load_sym(h_gtk, "gtk_menu_new", gtk_menu_new);
    ok &= load_sym(h_gtk, "gtk_menu_item_new_with_label", gtk_menu_item_new_with_label);
    ok &= load_sym(h_gtk, "gtk_menu_item_set_submenu", gtk_menu_item_set_submenu);
    ok &= load_sym(h_gtk, "gtk_menu_shell_append", gtk_menu_shell_append);
    ok &= load_sym(h_gtk, "gtk_menu_shell_select_first", gtk_menu_shell_select_first);

    ok &= load_sym(h_gtk, "gtk_dialog_new_with_buttons", gtk_dialog_new_with_buttons);
    ok &= load_sym(h_gtk, "gtk_dialog_get_content_area", gtk_dialog_get_content_area);
    ok &= load_sym(h_gtk, "gtk_dialog_run", gtk_dialog_run);

    ok &= load_sym(h_gtk, "gtk_drawing_area_new", gtk_drawing_area_new);
    ok &= load_sym(h_gtk, "gtk_widget_set_size_request", gtk_widget_set_size_request);
    ok &= load_sym(h_gtk, "gtk_widget_set_can_focus", gtk_widget_set_can_focus);
    ok &= load_sym(h_gtk, "gtk_widget_grab_focus", gtk_widget_grab_focus);
    ok &= load_sym(h_gtk, "gtk_widget_show_all", gtk_widget_show_all);
    ok &= load_sym(h_gtk, "gtk_widget_show", gtk_widget_show);
    ok &= load_sym(h_gtk, "gtk_widget_hide", gtk_widget_hide);
    ok &= load_sym(h_gtk, "gtk_widget_get_visible", gtk_widget_get_visible);
    ok &= load_sym(h_gtk, "gtk_widget_destroy", gtk_widget_destroy);
    ok &= load_sym(h_gtk, "gtk_widget_queue_draw", gtk_widget_queue_draw);
    ok &= load_sym(h_gtk, "gtk_widget_add_events", gtk_widget_add_events);
    ok &= load_sym(h_gtk, "gtk_widget_get_allocation", gtk_widget_get_allocation);
    ok &= load_sym(h_gtk, "gtk_widget_get_allocated_width", gtk_widget_get_allocated_width);
    ok &= load_sym(h_gtk, "gtk_widget_get_allocated_height", gtk_widget_get_allocated_height);
    ok &= load_sym(h_gtk, "gtk_widget_set_margin_top", gtk_widget_set_margin_top);
    ok &= load_sym(h_gtk, "gtk_widget_set_margin_bottom", gtk_widget_set_margin_bottom);
    ok &= load_sym(h_gtk, "gtk_widget_set_margin_start", gtk_widget_set_margin_start);
    ok &= load_sym(h_gtk, "gtk_widget_set_margin_end", gtk_widget_set_margin_end);
    ok &= load_sym(h_gtk, "gtk_widget_get_accessible", gtk_widget_get_accessible);

    ok &= load_sym(h_gobj, "g_signal_connect_data", g_signal_connect_data);
    ok &= load_sym(h_glib, "g_timeout_add", g_timeout_add);

    ok &= load_sym(h_atk, "atk_object_set_name", atk_object_set_name);
    ok &= load_sym(h_atk, "atk_object_set_description", atk_object_set_description);
    ok &= load_sym(h_atk, "atk_object_set_role", atk_object_set_role);
    ok &= load_sym(h_atk, "atk_object_get_name", atk_object_get_name);
    ok &= load_sym(h_atk, "atk_object_get_role", atk_object_get_role);

    ok &= load_sym(h_cairo, "cairo_image_surface_create_for_data", cairo_image_surface_create_for_data);
    ok &= load_sym(h_cairo, "cairo_set_source_surface", cairo_set_source_surface);
    ok &= load_sym(h_cairo, "cairo_scale", cairo_scale);
    ok &= load_sym(h_cairo, "cairo_paint", cairo_paint);
    ok &= load_sym(h_cairo, "cairo_surface_destroy", cairo_surface_destroy);

    return ok;
  }

  void set_a11y(GtkWidget *w, int role, const char *name, const char *desc = nullptr) const {
    if (!w || !gtk_widget_get_accessible) return;
    AtkObject *obj = gtk_widget_get_accessible(w);
    if (!obj) return;
    if (role >= 0 && atk_object_set_role) atk_object_set_role(obj, role);
    if (name && atk_object_set_name) atk_object_set_name(obj, name);
    if (desc && atk_object_set_description) atk_object_set_description(obj, desc);
  }

  gulong connect(gpointer obj, const char *sig, GCallback cb, gpointer data) const {
    return g_signal_connect_data(obj, sig, cb, data, nullptr, 0);
  }
};

}  // namespace pra_gtk

#endif /* PRA_GTK3_LOADER_H */
